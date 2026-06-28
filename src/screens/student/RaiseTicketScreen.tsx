import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch, Alert, StyleSheet, ActivityIndicator, Image, Modal, FlatList } from 'react-native';
import { useTickets, type TicketPriority } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { launchCamera, launchImageLibrary, type Asset } from 'react-native-image-picker';
import type { RootStackParamList } from '../../navigation/StudentStack';
import { uploadToCloudinary } from '../../services/ImageUploadService';

const ALL_CATEGORIES = ['IT Support', 'Maintenance', 'Library', 'Hostel Services', 'Cleaning', 'Other'];
const PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const MAX_FILES = 5;

export const RaiseTicketScreen = () => {
    const { addTicket } = useTickets();
    const { user } = useAuth();
    const navigation = useNavigation<NavigationProp<RootStackParamList>>();

    const isStaff = user?.role === 'staff';

    // Filter out staff's own department from categories
    const categories = useMemo(() => {
        if (isStaff && user?.department) {
            return ALL_CATEGORIES.filter(cat => 
                !cat.toLowerCase().includes(user.department!.toLowerCase()) &&
                !user.department!.toLowerCase().includes(cat.toLowerCase())
            );
        }
        return ALL_CATEGORIES;
    }, [isStaff, user?.department]);

    const [category, setCategory] = useState(categories[0]);
    const [priority, setPriority] = useState<TicketPriority>('Medium');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [visibility, setVisibility] = useState<'public' | 'restricted'>('restricted');
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<Asset[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const handleSelectFiles = async () => {
        if (selectedFiles.length >= MAX_FILES) {
            Alert.alert('Limit Reached', `You can only upload up to ${MAX_FILES} files.`);
            return;
        }
        const result = await launchImageLibrary({ 
            mediaType: 'mixed', // Support both images and videos
            selectionLimit: MAX_FILES - selectedFiles.length 
        });
        if (result.assets && result.assets.length > 0) {
            setSelectedFiles(prev => [...prev, ...result.assets!].slice(0, MAX_FILES));
        }
    };

    const handleCamera = async () => {
        if (selectedFiles.length >= MAX_FILES) {
            Alert.alert('Limit Reached', `You can only upload up to ${MAX_FILES} files.`);
            return;
        }
        const result = await launchCamera({ mediaType: 'photo', saveToPhotos: true });
        if (result.assets && result.assets.length > 0) {
            setSelectedFiles(prev => [...prev, ...result.assets!].slice(0, MAX_FILES));
        }
    };

    const handleRemoveFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (!location || !description) {
            Alert.alert('Error', 'Please fill in all required fields.');
            return;
        }

        setSubmitting(true);
        const uploadedUrls: string[] = [];

        // Upload all selected files
        for (const file of selectedFiles) {
            const url = await uploadToCloudinary(file);
            if (url) {
                uploadedUrls.push(url);
            } else {
                Alert.alert('Upload Failed', 'Some files could not be uploaded. Please try again.');
                setSubmitting(false);
                return;
            }
        }

        try {
            const newTicketShortId = await addTicket({
                title: `${category} Issue`,
                category,
                location,
                description,
                priority, 
                raisedBy: user?.id || 'unknown',
                isAnonymous: isStaff ? false : isAnonymous,
                evidenceUrl: uploadedUrls[0], // First file as main evidence
                attachments: uploadedUrls, // All files
                visibility: user?.role === 'admin' ? visibility : 'restricted',
            });

            navigation.navigate('TicketSuccess', { ticketId: newTicketShortId });
            
        } catch (error) {
            setSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Raise a Ticket</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} nestedScrollEnabled={true}>
                <Text style={styles.subtitle}>
                    Please fill in the details below to report an issue.
                </Text>

                {/* Admin Visibility Settings */}
                {user?.role === 'admin' && (
                    <View style={styles.section}>
                        <Text style={styles.label}>Visibility</Text>
                        <View style={styles.visibilityContainer}>
                            <TouchableOpacity 
                                style={[styles.visibilityOption, visibility === 'restricted' && styles.visibilityOptionActive]}
                                onPress={() => setVisibility('restricted')}
                            >
                                <Icon name="lock-closed-outline" size={20} color={visibility === 'restricted' ? '#2563EB' : '#64748B'} />
                                <Text style={[styles.visibilityText, visibility === 'restricted' && styles.visibilityTextActive]}>Department Only</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.visibilityOption, visibility === 'public' && styles.visibilityOptionActive]}
                                onPress={() => setVisibility('public')}
                            >
                                <Icon name="megaphone-outline" size={20} color={visibility === 'public' ? '#2563EB' : '#64748B'} />
                                <Text style={[styles.visibilityText, visibility === 'public' && styles.visibilityTextActive]}>Public (All Users)</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Priority Selection */}
                <View style={styles.section}>
                    <Text style={styles.label}>Priority</Text>
                    <View style={styles.priorityContainer}>
                        {PRIORITIES.map((p) => (
                            <TouchableOpacity
                                key={p}
                                style={[
                                    styles.priorityChip,
                                    priority === p && styles.priorityChipSelected,
                                    priority === p && { backgroundColor: getPriorityColor(p) }
                                ]}
                                onPress={() => setPriority(p)}
                            >
                                <Text style={[
                                    styles.priorityText,
                                    priority === p && styles.priorityTextSelected
                                ]}>{p}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Category - Modal Dropdown */}
                <View style={styles.section}>
                    <Text style={styles.label}>Category *</Text>
                    <TouchableOpacity
                        style={styles.dropdownButton}
                        onPress={() => setShowCategoryModal(true)}
                    >
                        <View style={styles.dropdownContent}>
                            <Icon name="folder-outline" size={20} color={colors.textSecondary} />
                            <Text style={styles.dropdownText}>{category}</Text>
                        </View>
                        <Icon name="chevron-down" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                </View>

                {/* Category Modal */}
                <Modal
                    visible={showCategoryModal}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowCategoryModal(false)}
                >
                    <TouchableOpacity 
                        style={styles.modalOverlay} 
                        activeOpacity={1} 
                        onPress={() => setShowCategoryModal(false)}
                    >
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Select Category</Text>
                                <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                                    <Icon name="close" size={24} color={colors.textPrimary} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={categories}
                                keyExtractor={(item) => item}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.modalItem,
                                            category === item && styles.modalItemSelected
                                        ]}
                                        onPress={() => {
                                            setCategory(item);
                                            setShowCategoryModal(false);
                                        }}
                                    >
                                        <Text style={[
                                            styles.modalItemText,
                                            category === item && styles.modalItemTextSelected
                                        ]}>{item}</Text>
                                        {category === item && (
                                            <Icon name="checkmark" size={20} color={colors.primary} />
                                        )}
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </TouchableOpacity>
                </Modal>

                {/* Location */}
                <View style={[styles.section, { zIndex: 1 }]}>
                    <Text style={styles.label}>Location *</Text>
                    <View style={styles.inputContainer}>
                        <Icon name="location-outline" size={20} color={colors.textSecondary} />
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Room 301, Main Block"
                            placeholderTextColor={colors.textSecondary}
                            value={location}
                            onChangeText={setLocation}
                        />
                    </View>
                </View>

                {/* Description */}
                <View style={[styles.section, { zIndex: 1 }]}>
                    <Text style={styles.label}>Description *</Text>
                    <View style={[styles.inputContainer, styles.textAreaContainer]}>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe the issue in detail..."
                            placeholderTextColor={colors.textSecondary}
                            multiline
                            textAlignVertical="top"
                            value={description}
                            onChangeText={setDescription}
                        />
                    </View>
                </View>

                {/* Upload Evidence */}
                <View style={[styles.section, { zIndex: 1 }]}>
                    <Text style={styles.label}>Upload Evidence ({selectedFiles.length}/{MAX_FILES})</Text>
                    
                    {/* Selected Files Grid */}
                    {selectedFiles.length > 0 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                            {selectedFiles.map((file, index) => (
                                <View key={index} style={styles.filePreviewWrapper}>
                                    <Image source={{ uri: file.uri }} style={styles.filePreviewImage} />
                                    <TouchableOpacity 
                                        style={styles.removeFileButton}
                                        onPress={() => handleRemoveFile(index)}
                                    >
                                        <Icon name="close-circle" size={20} color="#EF4444" />
                                    </TouchableOpacity>
                                    {file.type?.includes('video') && (
                                        <View style={styles.videoIndicator}>
                                            <Icon name="play" size={16} color="#FFFFFF" />
                                        </View>
                                    )}
                                </View>
                            ))}
                        </ScrollView>
                    )}

                    {/* Upload Button */}
                    {selectedFiles.length < MAX_FILES && (
                        <TouchableOpacity style={styles.uploadBox} onPress={handleSelectFiles}>
                            <View style={{ alignItems: 'center' }}>
                                <View style={styles.uploadIconCircle}>
                                    <Icon name="cloud-upload" size={24} color={colors.primary} />
                                </View>
                                <Text style={styles.uploadText}>Upload files</Text>
                                <Text style={styles.uploadSubtext}>Photos & Videos (up to 5)</Text>
                            </View>
                        </TouchableOpacity>
                    )}

                    {/* Camera Button */}
                    <TouchableOpacity onPress={handleCamera} style={{ marginTop: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon name="camera" size={18} color={colors.primary} />
                            <Text style={{ color: colors.primary, marginLeft: 6 }}>Take Photo</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Anonymous Toggle - Only for Students (Not Staff/Admin) */}
                {!isStaff && user?.role !== 'admin' && (
                    <View style={styles.toggleContainer}>
                        <View>
                            <Text style={styles.toggleLabel}>Submit Anonymously</Text>
                            <Text style={styles.toggleSubtext}>Hide your name from public view</Text>
                        </View>
                        <Switch
                            value={isAnonymous}
                            onValueChange={setIsAnonymous}
                            trackColor={{ false: '#CBD5E1', true: colors.primary }}
                            thumbColor={'#FFFFFF'}
                        />
                    </View>
                )}

                {/* Submit Button */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    style={[styles.submitButton, submitting && { opacity: 0.7 }]}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.submitButtonText}>Submit Ticket</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
};

const getPriorityColor = (p: string) => {
    switch (p) {
        case 'Low': return '#22c55e';
        case 'Medium': return '#f59e0b';
        case 'High': return '#f97316';
        case 'Urgent': return '#ef4444';
        default: return '#3b82f6';
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        paddingTop: 16,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        zIndex: 2000, // Header stays on top
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
        marginLeft: 16,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    subtitle: {
        color: '#64748B',
        marginBottom: 24,
    },
    section: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
    },
    priorityContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    priorityChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    priorityChipSelected: {
        borderColor: 'transparent',
    },
    priorityText: {
        color: '#64748B',
        fontWeight: '500',
    },
    priorityTextSelected: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    valueText: {
        color: '#0F172A',
    },
    dropdownButton: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0', // slate-200
        borderRadius: 12, // xl
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownMenu: {
        position: 'absolute',
        top: 80,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        maxHeight: 200,
        zIndex: 9999, // Ensure menu is higher than everything else in section
    },
     dropdownItem: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9', // slate-100
    },
    inputContainer: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        marginLeft: 12,
        color: '#0F172A',
        padding: 0,
    },
    textAreaContainer: {
        height: 128,
        alignItems: 'flex-start',
    },
    textArea: {
        fontSize: 16,
        marginLeft: 0,
    },
    uploadBox: {
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#CBD5E1', 
        borderStyle: 'dashed',
        borderRadius: 12,
        height: 180,
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    uploadIconCircle: {
        width: 48,
        height: 48,
        backgroundColor: '#EFF6FF',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    uploadText: {
        color: '#2563EB',
        fontWeight: '500',
    },
    uploadSubtext: {
        color: '#94A3B8', 
        fontSize: 12,
        marginTop: 4,
    },
    toggleContainer: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 32,
        elevation: 1,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    toggleLabel: {
        color: '#0F172A',
        fontWeight: 'bold',
    },
    toggleSubtext: {
        color: '#64748B',
        fontSize: 12,
    },
    submitButton: {
        backgroundColor: '#2563EB',
        height: 56,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
        marginBottom: 32,
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 18,
    },
    // Modal and Dropdown Styles
    dropdownContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dropdownText: {
        marginLeft: 12,
        color: '#0F172A',
        fontSize: 16,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '50%',
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    modalItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalItemSelected: {
        backgroundColor: '#EFF6FF',
    },
    modalItemText: {
        fontSize: 16,
        color: '#0F172A',
    },
    modalItemTextSelected: {
        color: '#2563EB',
        fontWeight: '600',
    },
    // Multi-file upload styles
    filePreviewWrapper: {
        width: 80,
        height: 80,
        marginRight: 8,
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative',
    },
    filePreviewImage: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
    },
    removeFileButton: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
    },
    videoIndicator: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 4,
        padding: 4,
    },
    visibilityContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    visibilityOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        backgroundColor: '#FFFFFF',
        gap: 8,
    },
    visibilityOptionActive: {
        borderColor: '#2563EB',
        backgroundColor: '#EFF6FF',
    },
    visibilityText: {
        color: '#64748B',
        fontWeight: '500',
    },
    visibilityTextActive: {
        color: '#2563EB',
        fontWeight: 'bold',
    },
});
