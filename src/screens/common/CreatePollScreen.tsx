import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Switch } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { usePolls } from '../../context/PollContext';
import { useAuth } from '../../context/AuthContext';

const DURATIONS = [
    { label: '1h', value: 1 },
    { label: '4h', value: 4 },
    { label: '24h', value: 24 },
    { label: '48h', value: 48 },
];

const DEPARTMENTS = ['IT Support', 'Maintenance', 'Library', 'Hostel Services', 'Cleaning', 'Other'];

export const CreatePollScreen = () => {
    const navigation = useNavigation();
    const { addPoll } = usePolls();
    const { user } = useAuth();

    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '']);
    const [selectedDuration, setSelectedDuration] = useState(1);
    const [visibility, setVisibility] = useState<'public' | 'restricted'>('public');
    const [department, setDepartment] = useState(DEPARTMENTS[0]);
    const [showDeptPicker, setShowDeptPicker] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const addOption = () => {
        if (options.length >= 6) {
            Alert.alert('Limit', 'Maximum 6 options allowed.');
            return;
        }
        setOptions([...options, '']);
    };

    const removeOption = (index: number) => {
        if (options.length <= 2) {
            Alert.alert('Minimum', 'At least 2 options are required.');
            return;
        }
        setOptions(options.filter((_, i) => i !== index));
    };

    const updateOption = (index: number, text: string) => {
        const updated = [...options];
        updated[index] = text;
        setOptions(updated);
    };

    const handleLaunch = async () => {
        if (!question.trim()) {
            Alert.alert('Error', 'Please enter a poll question.');
            return;
        }
        const validOptions = options.filter(o => o.trim());
        if (validOptions.length < 2) {
            Alert.alert('Error', 'Please add at least 2 options.');
            return;
        }

        setSubmitting(true);
        try {
            await addPoll({
                question: question.trim(),
                options: validOptions.map(text => ({ text: text.trim(), votes: 0 })),
                duration: selectedDuration,
                endsAt: new Date(Date.now() + selectedDuration * 3600000),
                createdBy: user?.id || '',
                createdByName: user?.name || 'Unknown',
                visibility,
                department: visibility === 'restricted' ? department : '',
            });
            Alert.alert('Success! 🗳️', 'Your poll is now live!', [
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
                <Text style={styles.headerTitle}>Create Live Poll</Text>
                <View style={{ width: 60 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                {/* Question */}
                <Text style={styles.sectionTitle}>Poll Question</Text>
                <View style={styles.inputCard}>
                    <TextInput
                        style={styles.questionInput}
                        placeholder="What would you like to ask the students?"
                        placeholderTextColor="#94A3B8"
                        value={question}
                        onChangeText={setQuestion}
                        maxLength={150}
                        multiline
                    />
                    <Text style={styles.charCount}>{question.length} / 150</Text>
                </View>

                {/* Options */}
                <View style={styles.optionsHeader}>
                    <Text style={styles.sectionTitle}>Options</Text>
                    <Text style={styles.minRequired}>MIN. 2 REQUIRED</Text>
                </View>

                {options.map((opt, index) => (
                    <View key={index} style={styles.optionRow}>
                        <TextInput
                            style={styles.optionInput}
                            placeholder={`Option ${index + 1}`}
                            placeholderTextColor="#94A3B8"
                            value={opt}
                            onChangeText={(text) => updateOption(index, text)}
                        />
                        <TouchableOpacity
                            style={styles.removeOptionBtn}
                            onPress={() => removeOption(index)}
                        >
                            <Icon name="trash" size={18} color="#2563EB" />
                        </TouchableOpacity>
                    </View>
                ))}

                <TouchableOpacity style={styles.addOptionBtn} onPress={addOption}>
                    <Icon name="add-circle" size={22} color="#2563EB" />
                    <Text style={styles.addOptionText}>Add Option</Text>
                </TouchableOpacity>

                {/* Duration */}
                <Text style={styles.sectionTitle}>Poll Duration</Text>
                <View style={styles.durationRow}>
                    {DURATIONS.map((d) => (
                        <TouchableOpacity
                            key={d.value}
                            style={[
                                styles.durationChip,
                                selectedDuration === d.value && styles.durationChipActive,
                            ]}
                            onPress={() => setSelectedDuration(d.value)}
                        >
                            <Text style={[
                                styles.durationChipText,
                                selectedDuration === d.value && styles.durationChipTextActive,
                            ]}>{d.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Visibility */}
                <Text style={styles.sectionTitle}>Visibility</Text>
                <View style={styles.visibilityRow}>
                    <TouchableOpacity
                        style={[styles.visibilityOption, visibility === 'public' && styles.visibilityActive]}
                        onPress={() => setVisibility('public')}
                    >
                        <Icon name="globe-outline" size={18} color={visibility === 'public' ? '#FFFFFF' : '#64748B'} />
                        <Text style={[styles.visibilityText, visibility === 'public' && styles.visibilityTextActive]}>
                            Public
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.visibilityOption, visibility === 'restricted' && styles.visibilityActive]}
                        onPress={() => setVisibility('restricted')}
                    >
                        <Icon name="lock-closed-outline" size={18} color={visibility === 'restricted' ? '#FFFFFF' : '#64748B'} />
                        <Text style={[styles.visibilityText, visibility === 'restricted' && styles.visibilityTextActive]}>
                            Department
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Department Selector */}
                {visibility === 'restricted' && (
                    <View style={{ marginTop: 16 }}>
                        <Text style={styles.label}>Target Department</Text>
                        <TouchableOpacity
                            style={styles.selector}
                            onPress={() => setShowDeptPicker(!showDeptPicker)}
                        >
                            <Text style={styles.selectorText}>{department}</Text>
                            <Icon name={showDeptPicker ? 'chevron-up' : 'chevron-down'} size={16} color="#64748B" />
                        </TouchableOpacity>
                        {showDeptPicker && (
                            <View style={styles.dropdownList}>
                                {DEPARTMENTS.map((dept) => (
                                    <TouchableOpacity
                                        key={dept}
                                        style={styles.dropdownItem}
                                        onPress={() => { setDepartment(dept); setShowDeptPicker(false); }}
                                    >
                                        <Text style={[
                                            styles.dropdownText,
                                            department === dept && { color: '#2563EB', fontWeight: 'bold' }
                                        ]}>{dept}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                )}

                {/* Info Banner */}
                <View style={styles.infoBanner}>
                    <Icon name="information-circle" size={20} color="#2563EB" />
                    <Text style={styles.infoBannerText}>
                        This poll will be visible to {visibility === 'public'
                            ? 'all registered users'
                            : `${department} department`
                        } for {selectedDuration} hour{selectedDuration > 1 ? 's' : ''}.
                    </Text>
                </View>

                {/* Launch Button */}
                <TouchableOpacity
                    style={[styles.launchButton, submitting && { opacity: 0.6 }]}
                    onPress={handleLaunch}
                    disabled={submitting}
                >
                    <Text style={styles.launchButtonText}>
                        {submitting ? 'Launching...' : 'Launch Live Poll'}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.footerText}>ADMIN CONSOLE • LIVE ENGAGEMENT</Text>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16, paddingTop: 48, paddingBottom: 16,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    cancelText: { color: '#2563EB', fontSize: 16, fontWeight: '600' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
    scrollContent: { padding: 20, paddingBottom: 40 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginBottom: 12, marginTop: 8 },
    inputCard: {
        backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0',
        padding: 16, marginBottom: 24,
    },
    questionInput: { fontSize: 16, color: '#0F172A', minHeight: 80, textAlignVertical: 'top' },
    charCount: { textAlign: 'right', color: '#94A3B8', fontSize: 12, marginTop: 8 },
    optionsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    minRequired: { color: '#2563EB', fontSize: 12, fontWeight: 'bold' },
    optionRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: 12,
        backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0',
        paddingHorizontal: 16, paddingVertical: 14,
    },
    optionInput: { flex: 1, fontSize: 16, color: '#0F172A', padding: 0 },
    removeOptionBtn: {
        width: 36, height: 36, borderRadius: 8, backgroundColor: '#EFF6FF',
        alignItems: 'center', justifyContent: 'center', marginLeft: 12,
    },
    addOptionBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: 12, borderWidth: 2, borderColor: '#E2E8F0',
        borderStyle: 'dashed', marginBottom: 24,
    },
    addOptionText: { color: '#2563EB', fontWeight: '600', marginLeft: 8, fontSize: 15 },
    durationRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    durationChip: {
        flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#FFFFFF',
        alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0',
    },
    durationChipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
    durationChipText: { fontWeight: 'bold', color: '#475569' },
    durationChipTextActive: { color: '#FFFFFF' },
    visibilityRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    visibilityOption: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: 12, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', gap: 8,
    },
    visibilityActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
    visibilityText: { fontWeight: '600', color: '#64748B' },
    visibilityTextActive: { color: '#FFFFFF' },
    label: { fontSize: 14, fontWeight: 'bold', color: '#0F172A', marginBottom: 8 },
    selector: {
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12,
        padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    },
    selectorText: { color: '#0F172A', fontWeight: '500' },
    dropdownList: {
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12,
        marginTop: 4, overflow: 'hidden',
    },
    dropdownItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    dropdownText: { color: '#0F172A', fontSize: 15 },
    infoBanner: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF',
        padding: 14, borderRadius: 12, marginTop: 24, marginBottom: 24, gap: 10,
    },
    infoBannerText: { flex: 1, color: '#1E40AF', fontSize: 13, lineHeight: 18 },
    launchButton: {
        backgroundColor: '#2563EB', paddingVertical: 18, borderRadius: 16, alignItems: 'center',
        shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    },
    launchButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' },
    footerText: {
        textAlign: 'center', color: '#94A3B8', fontSize: 11, fontWeight: 'bold',
        marginTop: 16, letterSpacing: 1.5,
    },
});
