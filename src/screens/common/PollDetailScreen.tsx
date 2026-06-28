import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { usePolls } from '../../context/PollContext';
import { useAuth } from '../../context/AuthContext';

export const PollDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { pollId } = route.params;
    const { polls, votePoll, endPoll } = usePolls();
    const { user } = useAuth();

    const poll = polls.find(p => p.id === pollId);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [hasVoted, setHasVoted] = useState(false);
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (poll && user) {
            setHasVoted(poll.voters.includes(user.id));
        }
    }, [poll, user]);

    useEffect(() => {
        if (!poll) return;
        const updateTimer = () => {
            const diff = new Date(poll.endsAt).getTime() - Date.now();
            if (diff <= 0) { setTimeLeft('Poll Ended'); return; }
            const h = Math.floor(diff / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
        };
        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [poll?.endsAt]);

    if (!poll) return null;

    const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
    const isEnded = poll.status === 'ended' || new Date(poll.endsAt) <= new Date();
    const canManage = user?.role === 'admin' || user?.id === poll.createdBy;

    const handleVote = async () => {
        if (selectedOption === null) {
            Alert.alert('Select', 'Please select an option to vote.');
            return;
        }
        await votePoll(poll.id, selectedOption);
        setHasVoted(true);
    };

    const handleEndPoll = () => {
        Alert.alert('End Poll', 'Are you sure you want to end this poll?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'End', style: 'destructive', onPress: () => endPoll(poll.id) },
        ]);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Live Poll</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Timer Badge */}
                <View style={[styles.timerCard, isEnded && { backgroundColor: '#F1F5F9' }]}>
                    <Icon name="time-outline" size={20} color={isEnded ? '#94A3B8' : '#2563EB'} />
                    <Text style={[styles.timerText, isEnded && { color: '#94A3B8' }]}>
                        {isEnded ? 'Poll Ended' : `Time Remaining: ${timeLeft}`}
                    </Text>
                </View>

                {/* Question */}
                <Text style={styles.question}>{poll.question}</Text>
                <Text style={styles.createdBy}>
                    Created by {poll.createdByName} • {totalVotes} vote{totalVotes !== 1 ? 's' : ''}
                </Text>

                {/* Options */}
                {poll.options.map((option, index) => {
                    const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                    const showResults = hasVoted || isEnded;

                    return (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.optionCard,
                                !showResults && selectedOption === index && styles.optionSelected,
                                showResults && styles.optionResult,
                            ]}
                            onPress={() => !hasVoted && !isEnded && setSelectedOption(index)}
                            disabled={hasVoted || isEnded}
                            activeOpacity={0.7}
                        >
                            {showResults && (
                                <View
                                    style={[
                                        styles.progressBar,
                                        { width: `${percentage}%` },
                                        percentage > 50 ? styles.progressHigh : styles.progressLow,
                                    ]}
                                />
                            )}
                            <View style={styles.optionContent}>
                                <View style={styles.optionLeft}>
                                    {!showResults && (
                                        <View style={[
                                            styles.radio,
                                            selectedOption === index && styles.radioSelected,
                                        ]}>
                                            {selectedOption === index && <View style={styles.radioDot} />}
                                        </View>
                                    )}
                                    <Text style={[styles.optionText, showResults && { fontWeight: 'bold' }]}>
                                        {option.text}
                                    </Text>
                                </View>
                                {showResults && (
                                    <Text style={styles.percentageText}>{percentage}%</Text>
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}

                {/* Vote Button */}
                {!hasVoted && !isEnded && (
                    <TouchableOpacity style={styles.voteButton} onPress={handleVote}>
                        <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
                        <Text style={styles.voteButtonText}>Submit Vote</Text>
                    </TouchableOpacity>
                )}

                {hasVoted && !isEnded && (
                    <View style={styles.votedBanner}>
                        <Icon name="checkmark-circle" size={20} color="#16A34A" />
                        <Text style={styles.votedBannerText}>You've voted! Results will be final when the poll ends.</Text>
                    </View>
                )}

                {/* End Poll (Admin/Creator) */}
                {canManage && !isEnded && (
                    <TouchableOpacity style={styles.endButton} onPress={handleEndPoll}>
                        <Icon name="stop-circle" size={20} color="#EF4444" />
                        <Text style={styles.endButtonText}>End Poll Now</Text>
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
    scrollContent: { padding: 20, paddingBottom: 40 },
    timerCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF',
        padding: 14, borderRadius: 12, marginBottom: 20, gap: 10,
    },
    timerText: { color: '#2563EB', fontWeight: 'bold', fontSize: 14 },
    question: { fontSize: 24, fontWeight: 'bold', color: '#0F172A', lineHeight: 32, marginBottom: 8 },
    createdBy: { color: '#64748B', fontSize: 13, marginBottom: 24 },
    optionCard: {
        backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 2, borderColor: '#E2E8F0',
        marginBottom: 12, overflow: 'hidden', position: 'relative',
    },
    optionSelected: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
    optionResult: { borderColor: '#F1F5F9' },
    progressBar: {
        position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 12,
    },
    progressHigh: { backgroundColor: '#DBEAFE' },
    progressLow: { backgroundColor: '#F1F5F9' },
    optionContent: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 16, zIndex: 1,
    },
    optionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
    radio: {
        width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#CBD5E1',
        alignItems: 'center', justifyContent: 'center',
    },
    radioSelected: { borderColor: '#2563EB' },
    radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2563EB' },
    optionText: { color: '#0F172A', fontSize: 16, flex: 1 },
    percentageText: { color: '#2563EB', fontWeight: 'bold', fontSize: 16, marginLeft: 12 },
    voteButton: {
        backgroundColor: '#2563EB', paddingVertical: 16, borderRadius: 14, flexDirection: 'row',
        alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 16,
        shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    },
    voteButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' },
    votedBanner: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FDF4',
        padding: 14, borderRadius: 12, marginTop: 16, gap: 10,
    },
    votedBannerText: { color: '#166534', fontSize: 13, flex: 1 },
    endButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: 12, backgroundColor: '#FEF2F2',
        marginTop: 16, gap: 8, borderWidth: 1, borderColor: '#FECACA',
    },
    endButtonText: { color: '#EF4444', fontWeight: 'bold', fontSize: 15 },
});
