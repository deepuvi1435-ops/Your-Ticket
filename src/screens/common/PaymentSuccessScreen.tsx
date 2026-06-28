import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, PermissionsAndroid } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';

export const PaymentSuccessScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const viewShotRef = useRef<any>(null);

    const { amount, campaignTitle, txnId } = route.params || {};
    const displayAmount = amount || 0;
    const displayTitle = campaignTitle || 'Campaign';
    const displayTxnId = txnId || `#${Math.floor(1000000 + Math.random() * 9000000)}`;

    const captureScreen = async (): Promise<string | null> => {
        try {
            if (viewShotRef.current) {
                const uri = await viewShotRef.current.capture();
                return uri;
            }
        } catch (error) {
            console.error('Capture failed:', error);
        }
        return null;
    };

    const handleShare = async () => {
        const uri = await captureScreen();
        if (uri) {
            try {
                await Share.open({
                    url: Platform.OS === 'android' ? `file://${uri}` : uri,
                    type: 'image/png',
                    title: 'Contribution Receipt',
                });
            } catch (error: any) {
                if (error?.message !== 'User did not share') {
                    console.error('Share error:', error);
                }
            }
        }
    };

    const handleReceipt = async () => {
        const uri = await captureScreen();
        if (uri) {
            try {
                // On Android, request permission
                if (Platform.OS === 'android') {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                    );
                }
                // Use Share to save/share as receipt
                await Share.open({
                    url: Platform.OS === 'android' ? `file://${uri}` : uri,
                    type: 'image/png',
                    title: 'Save Receipt',
                    filename: `receipt_${displayTxnId}`,
                });
            } catch (error: any) {
                if (error?.message !== 'User did not share') {
                    console.error('Receipt error:', error);
                }
            }
        }
    };

    const handleBackToHome = () => {
        navigation.popToTop();
    };

    return (
        <View style={styles.container}>
            <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }} style={styles.captureArea}>
                {/* Done */}
                <TouchableOpacity style={styles.doneButton} onPress={handleBackToHome}>
                    <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>

                {/* Success Icon */}
                <View style={styles.successIconWrapper}>
                    <View style={styles.successIcon}>
                        <Icon name="checkmark" size={36} color="#FFFFFF" />
                    </View>
                </View>

                {/* Title */}
                <Text style={styles.title}>Payment Successful</Text>
                <Text style={styles.subtitle}>
                    Your contribution to the university has been{'\n'}processed successfully.
                </Text>

                {/* Receipt Card */}
                <View style={styles.receiptCard}>
                    <Text style={styles.amountLabel}>AMOUNT CONTRIBUTED</Text>
                    <Text style={styles.amountValue}>₹{displayAmount.toLocaleString()}.00</Text>
                    <View style={styles.divider} />
                    <Text style={styles.campaignName}>{displayTitle}</Text>
                    <Text style={styles.txnId}>TXN ID: {displayTxnId}</Text>
                </View>
            </ViewShot>

            {/* Actions */}
            <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                    <View style={styles.actionIconCircle}>
                        <Icon name="share-social" size={22} color="#475569" />
                    </View>
                    <Text style={styles.actionLabel}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton} onPress={handleReceipt}>
                    <View style={styles.actionIconCircle}>
                        <Icon name="document-text" size={22} color="#475569" />
                    </View>
                    <Text style={styles.actionLabel}>Receipt</Text>
                </TouchableOpacity>
            </View>

            {/* Back to Home */}
            <TouchableOpacity style={styles.homeButton} onPress={handleBackToHome}>
                <Text style={styles.homeButtonText}>Back to Home</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAF5',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    captureArea: {
        width: '100%',
        alignItems: 'center',
        backgroundColor: '#FAFAF5',
        paddingTop: 20,
    },
    doneButton: {
        alignSelf: 'flex-end',
        paddingVertical: 8,
        paddingHorizontal: 4,
    },
    doneText: {
        color: '#475569',
        fontSize: 16,
        fontWeight: '600',
    },
    successIconWrapper: {
        marginBottom: 24,
        marginTop: 16,
    },
    successIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#C5A84E',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#C5A84E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 32,
    },
    receiptCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 28,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        marginBottom: 32,
    },
    amountLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        color: '#C5A84E',
        marginBottom: 8,
    },
    amountValue: {
        fontSize: 38,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 16,
    },
    divider: {
        width: '60%',
        height: 1,
        backgroundColor: '#F1F5F9',
        marginBottom: 16,
    },
    campaignName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0F172A',
        textAlign: 'center',
        marginBottom: 8,
    },
    txnId: {
        fontSize: 12,
        color: '#CBD5E1',
        letterSpacing: 0.5,
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 60,
        marginBottom: 32,
    },
    actionButton: {
        alignItems: 'center',
    },
    actionIconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    actionLabel: {
        color: '#475569',
        fontSize: 13,
        fontWeight: '600',
    },
    homeButton: {
        backgroundColor: '#C5A84E',
        paddingVertical: 18,
        borderRadius: 16,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#C5A84E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    homeButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
    },
});
