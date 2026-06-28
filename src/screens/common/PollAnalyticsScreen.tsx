import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { usePolls } from '../../context/PollContext';
import { useAuth } from '../../context/AuthContext';

export const PollAnalyticsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { pollId } = route.params;
    const { polls } = usePolls();
    const { user } = useAuth();

    const poll = polls.find(p => p.id === pollId);
    if (!poll) return null;

    const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
    const isActive = poll.status === 'active' && new Date(poll.endsAt) > new Date();
    const isAdmin = user?.role === 'admin';

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Poll Analytics</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Status Badge */}
                <View style={[styles.statusBanner, isActive ? styles.activeBanner : styles.endedBanner]}>
                    <View style={[styles.statusDot, isActive ? styles.activeDot : styles.endedDot]} />
                    <Text style={[styles.statusText, isActive ? styles.activeStatusText : styles.endedStatusText]}>
                        {isActive ? 'Live Poll' : 'Poll Ended'}
                    </Text>
                </View>

                {/* Question */}
                <Text style={styles.question}>{poll.question}</Text>
                <Text style={styles.meta}>
                    Created by {poll.createdByName} • {poll.visibility === 'public' ? 'Public' : poll.department}
                </Text>

                {/* Stats Summary */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{totalVotes}</Text>
                        <Text style={styles.statLabel}>Total Votes</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{poll.options.length}</Text>
                        <Text style={styles.statLabel}>Options</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{poll.voterDetails?.length || poll.voters.length}</Text>
                        <Text style={styles.statLabel}>Voters</Text>
                    </View>
                </View>

                {/* Results Breakdown */}
                <Text style={styles.sectionTitle}>Results Breakdown</Text>
                {poll.options.map((option, index) => {
                    const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                    const votersForOption = (poll.voterDetails || []).filter(v => v.optionIndex === index);
                    const isWinning = option.votes === Math.max(...poll.options.map(o => o.votes)) && option.votes > 0;

                    return (
                        <View key={index} style={[styles.optionCard, isWinning && styles.winningOption]}>
                            <View style={styles.optionHeader}>
                                <Text style={[styles.optionText, isWinning && { color: '#2563EB' }]}>
                                    {isWinning && '🏆 '}{option.text}
                                </Text>
                                <Text style={[styles.optionPercentage, isWinning && { color: '#2563EB' }]}>
                                    {percentage}%
                                </Text>
                            </View>

                            {/* Progress bar */}
                            <View style={styles.progressTrack}>
                                <View style={[
                                    styles.progressFill,
                                    { width: `${percentage}%` },
                                    isWinning && { backgroundColor: '#2563EB' },
                                ]} />
                            </View>

                            <Text style={styles.optionVoteCount}>
                                {option.votes} vote{option.votes !== 1 ? 's' : ''}
                            </Text>

                            {/* Voter Details - visible to admin and creator */}
                            {(isAdmin || user?.id === poll.createdBy) && votersForOption.length > 0 && (
                                <View style={styles.votersSection}>
                                    {votersForOption.map((voter, vi) => (
                                        <View key={vi} style={styles.voterRow}>
                                            <View style={styles.voterAvatar}>
                                                <Text style={styles.voterInitial}>
                                                    {voter.userName.charAt(0).toUpperCase()}
                                                </Text>
                                            </View>
                                            <Text style={styles.voterName}>{voter.userName}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    );
                })}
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
    scrollContent: { padding: 20, paddingBottom: 40 },
    statusBanner: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 12, marginBottom: 16, gap: 8, alignSelf: 'flex-start',
    },
    activeBanner: { backgroundColor: '#F0FDF4' },
    endedBanner: { backgroundColor: '#F1F5F9' },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    activeDot: { backgroundColor: '#22C55E' },
    endedDot: { backgroundColor: '#94A3B8' },
    statusText: { fontWeight: 'bold', fontSize: 13 },
    activeStatusText: { color: '#16A34A' },
    endedStatusText: { color: '#64748B' },
    question: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', lineHeight: 30, marginBottom: 8 },
    meta: { color: '#64748B', fontSize: 13, marginBottom: 24 },
    statsRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
    statCard: {
        flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16,
        alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9',
    },
    statValue: { fontSize: 24, fontWeight: 'bold', color: '#0F172A' },
    statLabel: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
    sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#0F172A', marginBottom: 14 },
    optionCard: {
        backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, marginBottom: 12,
        borderWidth: 1, borderColor: '#F1F5F9',
    },
    winningOption: { borderColor: '#BFDBFE', backgroundColor: '#F0F7FF' },
    optionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    optionText: { fontSize: 15, fontWeight: 'bold', color: '#0F172A', flex: 1 },
    optionPercentage: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginLeft: 12 },
    progressTrack: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden', marginBottom: 6 },
    progressFill: { height: '100%', backgroundColor: '#94A3B8', borderRadius: 4 },
    optionVoteCount: { color: '#94A3B8', fontSize: 12 },
    votersSection: { marginTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12 },
    voterRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
    voterAvatar: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: '#EFF6FF',
        alignItems: 'center', justifyContent: 'center',
    },
    voterInitial: { color: '#2563EB', fontWeight: 'bold', fontSize: 12 },
    voterName: { color: '#475569', fontSize: 13 },
});
