import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Image, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useFunds } from '../../context/FundContext';
import { useAuth } from '../../context/AuthContext';
import { launchImageLibrary } from 'react-native-image-picker';
import { uploadToCloudinary } from '../../services/ImageUploadService';

const DEPARTMENTS = ['IT Support', 'Maintenance', 'Library', 'Hostel Services', 'Cleaning', 'Other'];

export const CreateCampaignScreen = () => {
    const navigation = useNavigation();
    const { addCampaign } = useFunds();
    const { user } = useAuth();

    const [title, setTitle] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [description, setDescription] = useState('');
    const [visibility, setVisibility] = useState<'public' | 'restricted'>('public');
    const [department, setDepartment] = useState(DEPARTMENTS[0]);
    const [showDeptPicker, setShowDeptPicker] = useState(false);
    const [coverImage, setCoverImage] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);

    // End date (default 30 days from now)
    const [endDate, setEndDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return d;
    });
    const [endDateText, setEndDateText] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    });

    const handleSelectCover = async () => {
        const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
        if (result.assets && result.assets.length > 0) {
            setCoverImage(result.assets[0]);
        }
    };

    const handleDateInput = (text: string) => {
        setEndDateText(text);
        // Parse dd/mm/yyyy
        const parts = text.split('/');
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                const parsed = new Date(year, month, day);
                if (!isNaN(parsed.getTime())) {
                    setEndDate(parsed);
                }
            }
        }
    };

    const handleLaunch = async () => {
        if (!title.trim()) { Alert.alert('Error', 'Please enter a campaign title.'); return; }
        if (!targetAmount || parseFloat(targetAmount) <= 0) { Alert.alert('Error', 'Please enter a valid target amount.'); return; }
        if (!description.trim()) { Alert.alert('Error', 'Please enter a description.'); return; }

        setSubmitting(true);
        let coverUrl = '';

        if (coverImage) {
            const url = await uploadToCloudinary(coverImage);
            if (url) { coverUrl = url; }
        }

        try {
            await addCampaign({
                title: title.trim(),
                description: description.trim(),
                coverImageUrl: coverUrl,
                targetAmount: parseFloat(targetAmount),
                department: visibility === 'restricted' ? department : '',
                endDate,
                createdBy: user?.id || '',
                createdByName: user?.name || 'Unknown',
                visibility,
            });
            Alert.alert('Campaign Created! 🎉', 'Your fundraiser is now live!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (e) {
            setSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Create Campaign</Text>
                <TouchableOpacity onPress={handleLaunch} disabled={submitting}>
                    <Text style={[styles.saveText, submitting && { opacity: 0.5 }]}>Save</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                {/* Cover Image */}
                <TouchableOpacity style={styles.coverUpload} onPress={handleSelectCover}>
                    {coverImage ? (
                        <Image source={{ uri: coverImage.uri }} style={styles.coverPreview} />
                    ) : (
                        <View style={styles.coverPlaceholder}>
                            <Icon name="camera" size={32} color="#2563EB" />
                            <Text style={styles.coverTitle}>Cover Image</Text>
                            <Text style={styles.coverSubtext}>Tap to upload campaign photo</Text>
                        </View>
                    )}
                </TouchableOpacity>

                {/* Title */}
                <Text style={styles.label}>Campaign Title</Text>
                <View style={styles.inputCard}>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g., Annual Library Fund"
                        placeholderTextColor="#94A3B8"
                        value={title}
                        onChangeText={setTitle}
                    />
                </View>

                {/* Target Amount */}
                <Text style={styles.label}>Target Amount</Text>
                <View style={styles.inputCard}>
                    <Text style={styles.currencyPrefix}>₹</Text>
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="0.00"
                        placeholderTextColor="#94A3B8"
                        value={targetAmount}
                        onChangeText={setTargetAmount}
                        keyboardType="numeric"
                    />
                </View>

                {/* Department & End Date Row */}
                <View style={styles.rowTwo}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                        <Text style={styles.label}>Department</Text>
                        <TouchableOpacity
                            style={styles.selector}
                            onPress={() => setShowDeptPicker(!showDeptPicker)}
                        >
                            <Text style={styles.selectorText} numberOfLines={1}>
                                {visibility === 'public' ? 'All' : department}
                            </Text>
                            <Icon name="chevron-down" size={16} color="#64748B" />
                        </TouchableOpacity>
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                        <Text style={styles.label}>End Date</Text>
                        <View style={styles.inputCard}>
                            <TextInput
                                style={styles.input}
                                placeholder="dd/mm/yyyy"
                                placeholderTextColor="#94A3B8"
                                value={endDateText}
                                onChangeText={handleDateInput}
                            />
                            <Icon name="calendar-outline" size={18} color="#94A3B8" />
                        </View>
                    </View>
                </View>

                {/* Department dropdown */}
                {showDeptPicker && (
                    <View style={styles.dropdownList}>
                        {DEPARTMENTS.map((dept) => (
                            <TouchableOpacity
                                key={dept}
                                style={styles.dropdownItem}
                                onPress={() => {
                                    setDepartment(dept);
                                    setVisibility('restricted');
                                    setShowDeptPicker(false);
                                }}
                            >
                                <Text style={[styles.dropdownText, department === dept && { color: '#2563EB', fontWeight: 'bold' }]}>
                                    {dept}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity
                            style={[styles.dropdownItem, { borderBottomWidth: 0 }]}
                            onPress={() => { setVisibility('public'); setShowDeptPicker(false); }}
                        >
                            <Text style={[styles.dropdownText, visibility === 'public' && { color: '#2563EB', fontWeight: 'bold' }]}>
                                All (Public)
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Description */}
                <Text style={styles.label}>Description & Purpose</Text>
                <View style={[styles.inputCard, { minHeight: 120 }]}>
                    <TextInput
                        style={[styles.input, { textAlignVertical: 'top', minHeight: 100 }]}
                        placeholder="Explain why you are raising funds..."
                        placeholderTextColor="#94A3B8"
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        maxLength={500}
                    />
                </View>
                <Text style={styles.charCount}>{description.length}/500</Text>

                {/* Launch Button */}
                <TouchableOpacity
                    style={[styles.launchButton, submitting && { opacity: 0.6 }]}
                    onPress={handleLaunch}
                    disabled={submitting}
                >
                    <Text style={styles.launchButtonText}>
                        {submitting ? 'Creating...' : 'Launch Campaign'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: {
        backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingTop: 48, paddingBottom: 16,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    cancelText: { color: '#64748B', fontSize: 16, fontWeight: '600' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
    saveText: { color: '#2563EB', fontSize: 16, fontWeight: 'bold' },
    scrollContent: { padding: 20, paddingBottom: 40 },
    coverUpload: {
        borderWidth: 2, borderColor: '#CBD5E1', borderStyle: 'dashed', borderRadius: 16,
        marginBottom: 24, overflow: 'hidden',
    },
    coverPlaceholder: { alignItems: 'center', paddingVertical: 40 },
    coverPreview: { width: '100%', height: 180, borderRadius: 14 },
    coverTitle: { color: '#0F172A', fontWeight: 'bold', fontSize: 16, marginTop: 10 },
    coverSubtext: { color: '#94A3B8', fontSize: 13, marginTop: 4 },
    label: { fontSize: 14, fontWeight: 'bold', color: '#0F172A', marginBottom: 8 },
    inputCard: {
        backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0',
        paddingHorizontal: 16, paddingVertical: 14, marginBottom: 20,
        flexDirection: 'row', alignItems: 'center',
    },
    input: { fontSize: 16, color: '#0F172A', padding: 0, flex: 1 },
    currencyPrefix: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginRight: 8 },
    rowTwo: { flexDirection: 'row', marginBottom: 4 },
    selector: {
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12,
        padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    },
    selectorText: { color: '#0F172A', fontWeight: '500' },
    dropdownList: {
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12,
        marginBottom: 20, overflow: 'hidden',
    },
    dropdownItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    dropdownText: { color: '#0F172A', fontSize: 15 },
    charCount: { textAlign: 'right', color: '#94A3B8', fontSize: 12, marginTop: -12, marginBottom: 20 },
    launchButton: {
        backgroundColor: '#2563EB', paddingVertical: 18, borderRadius: 16, alignItems: 'center',
        shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    },
    launchButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' },
});
