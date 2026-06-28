import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import type { Campaign } from '../context/FundContext';

interface FundraiserBannerProps {
    campaign: Campaign;
}

export const FundraiserBanner = ({ campaign }: FundraiserBannerProps) => {
    const navigation = useNavigation<any>();
    const progress = campaign.targetAmount > 0
        ? Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100)
        : 0;

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => navigation.navigate('CampaignDetail', { campaignId: campaign.id })}
            activeOpacity={0.85}
        >
            <View style={styles.topRow}>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>ACTIVE FUNDRAISER</Text>
                </View>
                <View style={styles.iconCircle}>
                    <Icon name="heart" size={20} color="#EA580C" />
                </View>
            </View>

            <Text style={styles.title} numberOfLines={1}>{campaign.title}</Text>

            <View style={styles.amountsRow}>
                <Text style={styles.raisedText}>₹{campaign.raisedAmount.toLocaleString()} raised</Text>
                <Text style={styles.goalText}>Goal: ₹{campaign.targetAmount.toLocaleString()}</Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>

            {/* CTA */}
            <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => navigation.navigate('CampaignDetail', { campaignId: campaign.id })}
            >
                <Text style={styles.ctaText}>Contribute Now</Text>
                <Icon name="arrow-forward" size={16} color="#EA580C" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 16,
        padding: 18,
        backgroundColor: '#F97316',
        shadowColor: '#EA580C',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    badge: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.25)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    amountsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    raisedText: {
        color: '#FED7AA',
        fontSize: 13,
        fontWeight: '600',
    },
    goalText: {
        color: '#FED7AA',
        fontSize: 13,
        fontWeight: '600',
    },
    progressTrack: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 3,
        marginBottom: 14,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 3,
    },
    ctaButton: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
    },
    ctaText: {
        color: '#EA580C',
        fontWeight: 'bold',
        fontSize: 15,
    },
});
