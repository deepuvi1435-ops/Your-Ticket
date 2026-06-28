import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useFunds } from '../../context/FundContext';
import { useAuth } from '../../context/AuthContext';

export const CampaignAnalyticsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { campaignId } = route.params;
    const { campaigns } = useFunds();
    const { user } = useAuth();

    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return null;

    const progress = campaign.targetAmount > 0
        ? Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100)
        : 0;
    const isActive = campaign.status === 'active' && new Date(campaign.endDate) > new Date();
    const isAdmin = user?.role === 'admin';
    const daysLeft = Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / 86400000));

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Campaign Analytics</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Cover */}
                {campaign.coverImageUrl ? (
                    <Image source={{ uri: campaign.coverImageUrl }} style={styles.coverImage} />
                ) : (
                    <View style={[styles.coverImage, styles.coverPlaceholder]}>
                        <Icon name="heart" size={40} color="#F97316" />
                    </View>
                )}

                {/* Status */}
                <View style={[styles.statusBanner, isActive ? styles.activeBanner : styles.endedBanner]}>
                    <View style={[styles.statusDot, isActive ? styles.activeDot : styles.endedDot]} />
                    <Text style={[styles.statusBannerText, isActive ? styles.activeText : styles.endedText]}>
                        {isActive ? `Active • ${daysLeft} days left` : 'Campaign Ended'}
                    </Text>
                </View>

                <Text style={styles.title}>{campaign.title}</Text>
                <Text style={styles.meta}>
                    by {campaign.createdByName} • {campaign.visibility === 'public' ? 'Public' : campaign.department}
                </Text>

                {/* Financial Summary */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryHeader}>
                        <Text style={styles.summaryTitle}>Financial Summary</Text>
                    </View>

                    <View style={styles.amountsRow}>
                        <View style={styles.amountItem}>
                            <Text style={styles.amountValue}>₹{campaign.raisedAmount.toLocaleString()}</Text>
                            <Text style={styles.amountLabel}>Raised</Text>
                        </View>
                        <View style={styles.amountDivider} />
                        <View style={styles.amountItem}>
                            <Text style={styles.amountValue}>₹{campaign.targetAmount.toLocaleString()}</Text>
                            <Text style={styles.amountLabel}>Goal</Text>
                        </View>
                        <View style={styles.amountDivider} />
                        <View style={styles.amountItem}>
                            <Text style={[styles.amountValue, { color: '#2563EB' }]}>{Math.round(progress)}%</Text>
                            <Text style={styles.amountLabel}>Progress</Text>
                        </View>
                    </View>

                    <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${progress}%` }]} />
                    </View>
                </View>

                {/* Contributors List */}
                <Text style={styles.sectionTitle}>
                    Contributors ({campaign.contributors.length})
                </Text>

                {campaign.contributors.length > 0 ? (
                    campaign.contributors.map((contributor, index) => (
                        <View key={index} style={styles.contributorCard}>
                            <View style={styles.contributorLeft}>
                                <View style={styles.contributorAvatar}>
                                    <Text style={styles.contributorInitial}>
                                        {contributor.userName.charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <View>
                                    <Text style={styles.contributorName}>{contributor.userName}</Text>
                                    <Text style={styles.contributorDate}>
                                        {new Date(contributor.contributedAt).toLocaleDateString()}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.contributorAmount}>₹{contributor.amount.toLocaleString()}</Text>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Icon name="people-outline" size={40} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No contributions yet</Text>
                    </View>
                )}

                {/* Description */}
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.description}>{campaign.description}</Text>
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
    coverImage: { width: '100%', height: 160 },
    coverPlaceholder: { backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center' },
    statusBanner: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 12, margin: 20, marginBottom: 8, gap: 8, alignSelf: 'flex-start',
    },
    activeBanner: { backgroundColor: '#F0FDF4' },
    endedBanner: { backgroundColor: '#F1F5F9' },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    activeDot: { backgroundColor: '#22C55E' },
    endedDot: { backgroundColor: '#94A3B8' },
    statusBannerText: { fontWeight: 'bold', fontSize: 13 },
    activeText: { color: '#16A34A' },
    endedText: { color: '#64748B' },
    title: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', paddingHorizontal: 20, lineHeight: 30, marginBottom: 4 },
    meta: { color: '#64748B', fontSize: 13, paddingHorizontal: 20, marginBottom: 20 },
    summaryCard: {
        backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, marginHorizontal: 20, marginBottom: 24,
        borderWidth: 1, borderColor: '#F1F5F9',
    },
    summaryHeader: { marginBottom: 16 },
    summaryTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
    amountsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    amountItem: { flex: 1, alignItems: 'center' },
    amountValue: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginBottom: 4 },
    amountLabel: { color: '#94A3B8', fontSize: 12 },
    amountDivider: { width: 1, height: 36, backgroundColor: '#F1F5F9' },
    progressTrack: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: '#2563EB', borderRadius: 4 },
    sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#0F172A', paddingHorizontal: 20, marginBottom: 14 },
    contributorCard: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginHorizontal: 20, marginBottom: 8,
        borderWidth: 1, borderColor: '#F1F5F9',
    },
    contributorLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    contributorAvatar: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF',
        alignItems: 'center', justifyContent: 'center',
    },
    contributorInitial: { color: '#2563EB', fontWeight: 'bold', fontSize: 16 },
    contributorName: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
    contributorDate: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
    contributorAmount: { fontSize: 16, fontWeight: 'bold', color: '#16A34A' },
    emptyState: { alignItems: 'center', paddingVertical: 32, marginHorizontal: 20 },
    emptyText: { color: '#94A3B8', fontSize: 14, marginTop: 8 },
    description: { color: '#475569', lineHeight: 22, fontSize: 15, paddingHorizontal: 20, marginBottom: 20 },
});
