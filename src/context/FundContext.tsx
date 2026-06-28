import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from './AuthContext';
import { Alert } from 'react-native';

export interface Contributor {
    userId: string;
    userName: string;
    amount: number;
    contributedAt: Date;
}

export interface Campaign {
    id: string;
    title: string;
    description: string;
    coverImageUrl: string;
    targetAmount: number;
    raisedAmount: number;
    contributors: Contributor[];
    department: string;
    endDate: Date;
    createdBy: string;
    createdByName: string;
    createdAt: Date;
    visibility: 'public' | 'restricted';
    status: 'active' | 'ended';
}

interface FundContextType {
    campaigns: Campaign[];
    loading: boolean;
    addCampaign: (data: Omit<Campaign, 'id' | 'createdAt' | 'status' | 'raisedAmount' | 'contributors'>) => Promise<string>;
    contribute: (campaignId: string, amount: number) => Promise<void>;
    getActiveCampaigns: () => Campaign[];
    getCampaignsForUser: () => Campaign[];
    endCampaign: (campaignId: string) => Promise<void>;
}

const FundContext = createContext<FundContextType | undefined>(undefined);

export const FundProvider = ({ children }: { children: ReactNode }) => {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const unsubscribe = firestore()
            .collection('campaigns')
            .orderBy('createdAt', 'desc')
            .onSnapshot(querySnapshot => {
                const fetched: Campaign[] = [];
                querySnapshot.forEach(doc => {
                    const data = doc.data();
                    fetched.push({
                        id: doc.id,
                        title: data.title,
                        description: data.description,
                        coverImageUrl: data.coverImageUrl || '',
                        targetAmount: data.targetAmount || 0,
                        raisedAmount: data.raisedAmount || 0,
                        contributors: (data.contributors || []).map((c: any) => ({
                            ...c,
                            contributedAt: c.contributedAt?.toDate ? c.contributedAt.toDate() : new Date(),
                        })),
                        department: data.department || '',
                        endDate: data.endDate ? data.endDate.toDate() : new Date(),
                        createdBy: data.createdBy,
                        createdByName: data.createdByName,
                        createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
                        visibility: data.visibility || 'public',
                        status: data.status || 'active',
                    });
                });
                setCampaigns(fetched);
                setLoading(false);
            }, error => {
                console.error('Error fetching campaigns:', error);
                setLoading(false);
            });

        return () => unsubscribe();
    }, []);

    const addCampaign = async (data: Omit<Campaign, 'id' | 'createdAt' | 'status' | 'raisedAmount' | 'contributors'>): Promise<string> => {
        try {
            const docRef = await firestore().collection('campaigns').add({
                title: data.title,
                description: data.description,
                coverImageUrl: data.coverImageUrl,
                targetAmount: data.targetAmount,
                raisedAmount: 0,
                contributors: [],
                department: data.department,
                endDate: firestore.Timestamp.fromDate(data.endDate),
                createdBy: user?.id || '',
                createdByName: user?.name || 'Unknown',
                createdAt: firestore.FieldValue.serverTimestamp(),
                visibility: data.visibility,
                status: 'active',
            });
            return docRef.id;
        } catch (error) {
            console.error('Error creating campaign:', error);
            Alert.alert('Error', 'Could not create campaign.');
            throw error;
        }
    };

    const contribute = async (campaignId: string, amount: number) => {
        if (!user) return;
        try {
            const ref = firestore().collection('campaigns').doc(campaignId);

            await ref.update({
                raisedAmount: firestore.FieldValue.increment(amount),
                contributors: firestore.FieldValue.arrayUnion({
                    userId: user.id,
                    userName: user.name,
                    amount,
                    contributedAt: new Date(),
                }),
            });
        } catch (error) {
            console.error('Error contributing:', error);
            Alert.alert('Error', 'Could not process your contribution.');
        }
    };

    const getActiveCampaigns = () => {
        const now = new Date();
        return campaigns.filter(c => c.status === 'active' && new Date(c.endDate) > now);
    };

    const getCampaignsForUser = () => {
        const active = getActiveCampaigns();
        if (!user) return [];

        if (user.role === 'admin') return active;

        return active.filter(c =>
            c.visibility === 'public' ||
            (c.visibility === 'restricted' && c.department === user.department)
        );
    };

    const endCampaign = async (campaignId: string) => {
        try {
            await firestore().collection('campaigns').doc(campaignId).update({
                status: 'ended',
            });
        } catch (error) {
            console.error('Error ending campaign:', error);
            Alert.alert('Error', 'Could not end campaign.');
        }
    };

    return (
        <FundContext.Provider value={{
            campaigns,
            loading,
            addCampaign,
            contribute,
            getActiveCampaigns,
            getCampaignsForUser,
            endCampaign,
        }}>
            {children}
        </FundContext.Provider>
    );
};

export const useFunds = () => {
    const context = useContext(FundContext);
    if (!context) {
        throw new Error('useFunds must be used within a FundProvider');
    }
    return context;
};
