import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import type { Poll } from '../context/PollContext';

interface PollBannerProps {
    poll: Poll;
}

export const PollBanner = ({ poll }: PollBannerProps) => {
    const navigation = useNavigation<any>();
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const updateTimer = () => {
            const now = new Date();
            const end = new Date(poll.endsAt);
            const diff = end.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeLeft('Ended');
                return;
            }

            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);

            if (hours > 0) {
                setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
            } else {
                setTimeLeft(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [poll.endsAt]);

    const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => navigation.navigate('PollDetail', { pollId: poll.id })}
            activeOpacity={0.85}
        >
            <View style={styles.topRow}>
                <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>LIVE POLL</Text>
                </View>
                <View style={styles.timerBadge}>
                    <Icon name="time-outline" size={14} color="#FFFFFF" />
                    <Text style={styles.timerText}>Ends in {timeLeft}</Text>
                </View>
            </View>

            <View style={styles.contentRow}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.question} numberOfLines={2}>{poll.question}</Text>
                    <Text style={styles.voteCount}>{totalVotes} vote{totalVotes !== 1 ? 's' : ''} so far</Text>
                </View>
                <View style={styles.arrowCircle}>
                    <Icon name="arrow-forward" size={20} color="#16A34A" />
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 16,
        padding: 16,
        backgroundColor: '#15803D',
        shadowColor: '#16A34A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        gap: 6,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4ADE80',
    },
    liveText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    timerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    timerText: {
        color: '#BBF7D0',
        fontSize: 12,
        fontWeight: '600',
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    question: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        lineHeight: 22,
    },
    voteCount: {
        color: '#BBF7D0',
        fontSize: 12,
        marginTop: 4,
    },
    arrowCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 12,
    },
});
