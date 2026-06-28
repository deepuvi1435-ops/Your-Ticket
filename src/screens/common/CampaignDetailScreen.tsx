import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image, TextInput, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useFunds } from '../../context/FundContext';
import { useAuth } from '../../context/AuthContext';

const PRESETS = [500, 1000, 2000];

export const CampaignDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { campaignId } = route.params;
    const { campaigns, contribute, endCampaign } = useFunds();
    const { user } = useAuth();

    const campaign = campaigns.find(c => c.id === campaignId);
    const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
    const [customAmount, setCustomAmount] = useState('');
    const [contributing, setContributing] = useState(false);

    if (!campaign) return null;

    const progress = campaign.targetAmount > 0
        ? Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100)
        : 0;

    const isEnded = campaign.status === 'ended' || new Date(campaign.endDate) <= new Date();
    const canManage = user?.role === 'admin' || user?.id === campaign.createdBy;
    const finalAmount = selectedAmount || parseFloat(customAmount) || 0;

    const handleContribute = async () => {
        if (finalAmount <= 0) {
            Alert.alert('Amount', 'Please select or enter a contribution amount.');
            return;
        }
        setContributing(true);
        await contribute(campaign.id, finalAmount);
        setContributing(false);
        // Navigate to payment success screen
        (navigation as any).navigate('PaymentSuccess', {
            amount: finalAmount,
            campaignTitle: campaign.title,
            txnId: `#${Math.floor(1000000 + Math.random() * 9000000)}`,
        });
    };

    const handleEndCampaign = () => {
        Alert.alert('End Campaign', 'Are you sure you want to end this campaign?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'End', style: 'destructive', onPress: () => endCampaign(campaign.id) },
        ]);
    };

    const daysLeft = Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / 86400000));

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Campaign</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Cover Image */}
                {campaign.coverImageUrl ? (
                    <Image source={{ uri: campaign.coverImageUrl }} style={styles.coverImage} />
                ) : (
                    <View style={[styles.coverImage, styles.coverPlaceholder]}>
                        <Icon name="heart" size={40} color="#F97316" />
                    </View>
                )}

                {/* Campaign Info */}
                <View style={styles.infoSection}>
                    <View style={styles.badgeRow}>
                        <View style={styles.fundraiserBadge}>
                            <Text style={styles.fundraiserBadgeText}>Fundraiser</Text>
                        </View>
                        {!isEnded && (
                            <Text style={styles.daysLeft}>{daysLeft} day{daysLeft !== 1 ? 's' : ''} left</Text>
                        )}
                        {isEnded && <Text style={[styles.daysLeft, { color: '#EF4444' }]}>Ended</Text>}
                    </View>

                    <Text style={styles.title}>{campaign.title}</Text>
                    <Text style={styles.organizer}>by {campaign.createdByName}</Text>

                    {/* Progress */}
                    <View style={styles.progressSection}>
                        <View style={styles.amountsRow}>
                            <Text style={styles.raisedAmount}>₹{campaign.raisedAmount.toLocaleString()}</Text>
                            <Text style={styles.targetAmount}>of ₹{campaign.targetAmount.toLocaleString()}</Text>
                        </View>
                        <View style={styles.progressTrack}>
                            <View style={[styles.progressFill, { width: `${progress}%` }]} />
                        </View>
                        <Text style={styles.contributorCount}>
                            {campaign.contributors.length} contributor{campaign.contributors.length !== 1 ? 's' : ''}
                        </Text>
                    </View>

                    {/* Description */}
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.description}>{campaign.description}</Text>
                </View>

                {/* Contribution Section */}
                {!isEnded && (
                    <View style={styles.contributeSection}>
                        <Text style={styles.sectionTitle}>Select contribution</Text>

                        <View style={styles.presetsRow}>
                            {PRESETS.map(amount => (
                                <TouchableOpacity
                                    key={amount}
                                    style={[
                                        styles.presetChip,
                                        selectedAmount === amount && styles.presetChipActive,
                                    ]}
                                    onPress={() => { setSelectedAmount(amount); setCustomAmount(''); }}
                                >
                                    <Text style={[
                                        styles.presetText,
                                        selectedAmount === amount && styles.presetTextActive,
                                    ]}>₹{amount}</Text>
                                    {selectedAmount === amount && (
                                        <Icon name="checkmark-circle" size={16} color="#FFFFFF" style={{ position: 'absolute', top: -6, right: -6 }} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.customLabel}>Custom Amount</Text>
                        <View style={styles.customInputCard}>
                            <Text style={styles.currencyPrefix}>₹</Text>
                            <TextInput
                                style={styles.customInput}
                                placeholder="0.00"
                                placeholderTextColor="#94A3B8"
                                value={customAmount}
                                onChangeText={(text) => { setCustomAmount(text); setSelectedAmount(null); }}
                                keyboardType="numeric"
                            />
                        </View>

                        {/* Summary */}
                        {finalAmount > 0 && (
                            <View style={styles.summary}>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryLabel}>Contribution</Text>
                                    <Text style={styles.summaryValue}>₹{finalAmount.toLocaleString()}</Text>
                                </View>
                                <View style={[styles.summaryRow, { borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12, marginTop: 8 }]}>
                                    <Text style={[styles.summaryLabel, { fontWeight: 'bold', fontSize: 16 }]}>Total</Text>
                                    <Text style={[styles.summaryValue, { fontWeight: 'bold', fontSize: 18 }]}>₹{finalAmount.toLocaleString()}</Text>
                                </View>
                            </View>
                        )}

                        {/* Contribute Button */}
                        <TouchableOpacity
                            style={[styles.contributeButton, (contributing || finalAmount <= 0) && { opacity: 0.6 }]}
                            onPress={handleContribute}
                            disabled={contributing || finalAmount <= 0}
                        >
                            <Text style={styles.contributeButtonText}>
                                {contributing ? 'Processing...' : `Contribute ₹${finalAmount > 0 ? finalAmount.toLocaleString() : '0'}`}
                            </Text>
                            <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                        </TouchableOpacity>

                        <View style={styles.secureNote}>
                            <Icon name="lock-closed" size={13} color="#94A3B8" />
                            <Text style={styles.secureNoteText}>Simulated contribution (no real payment)</Text>
                        </View>
                    </View>
                )}

                {/* End Campaign (Admin/Creator) */}
                {canManage && !isEnded && (
                    <TouchableOpacity style={styles.endButton} onPress={handleEndCampaign}>
                        <Icon name="stop-circle" size={20} color="#EF4444" />
                        <Text style={styles.endButtonText}>End Campaign</Text>
                    </TouchableOpacity>
                )}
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
    backBtn: { padding: 8, width: 40 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
    scrollContent: { paddingBottom: 40 },
    coverImage: { width: '100%', height: 200 },
    coverPlaceholder: { backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center' },
    infoSection: { padding: 20 },
    badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    fundraiserBadge: { backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
    fundraiserBadgeText: { color: '#2563EB', fontSize: 12, fontWeight: 'bold' },
    daysLeft: { color: '#64748B', fontSize: 13, fontWeight: '600' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#0F172A', lineHeight: 32, marginBottom: 4 },
    organizer: { color: '#64748B', fontSize: 14, marginBottom: 20 },
    progressSection: { marginBottom: 24 },
    amountsRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 8 },
    raisedAmount: { fontSize: 22, fontWeight: 'bold', color: '#0F172A' },
    targetAmount: { fontSize: 14, color: '#64748B' },
    progressTrack: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
    progressFill: { height: '100%', backgroundColor: '#2563EB', borderRadius: 4 },
    contributorCount: { color: '#64748B', fontSize: 13 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 12 },
    description: { color: '#475569', lineHeight: 22, fontSize: 15 },
    contributeSection: { padding: 20, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
    presetsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    presetChip: {
        flex: 1, paddingVertical: 16, borderRadius: 14, backgroundColor: '#FFFFFF',
        alignItems: 'center', borderWidth: 2, borderColor: '#E2E8F0', position: 'relative',
    },
    presetChipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
    presetText: { fontWeight: 'bold', fontSize: 16, color: '#0F172A' },
    presetTextActive: { color: '#FFFFFF' },
    customLabel: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 8 },
    customInputCard: {
        backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0',
        paddingHorizontal: 16, paddingVertical: 14, marginBottom: 20,
        flexDirection: 'row', alignItems: 'center',
    },
    currencyPrefix: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginRight: 8 },
    customInput: { fontSize: 16, color: '#0F172A', padding: 0, flex: 1 },
    summary: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#F1F5F9' },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryLabel: { color: '#64748B', fontSize: 14 },
    summaryValue: { color: '#0F172A', fontSize: 14 },
    contributeButton: {
        backgroundColor: '#2563EB', paddingVertical: 18, borderRadius: 16,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    },
    contributeButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' },
    secureNote: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        marginTop: 12, gap: 6,
    },
    secureNoteText: { color: '#94A3B8', fontSize: 12 },
    endButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: 12, backgroundColor: '#FEF2F2', marginHorizontal: 20,
        marginTop: 8, marginBottom: 16, gap: 8, borderWidth: 1, borderColor: '#FECACA',
    },
    endButtonText: { color: '#EF4444', fontWeight: 'bold', fontSize: 15 },
});
