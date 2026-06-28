import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from './AuthContext';
import { Alert } from 'react-native';

export interface PollOption {
    text: string;
    votes: number;
}

export interface VoterRecord {
    userId: string;
    userName: string;
    optionIndex: number;
}

export interface Poll {
    id: string;
    question: string;
    options: PollOption[];
    voters: string[];  // Simple ID array for quick lookups
    voterDetails: VoterRecord[];  // Detailed records for analytics
    duration: number;
    endsAt: Date;
    createdBy: string;
    createdByName: string;
    createdAt: Date;
    visibility: 'public' | 'restricted';
    department: string;
    status: 'active' | 'ended';
}

interface PollContextType {
    polls: Poll[];
    loading: boolean;
    addPoll: (data: Omit<Poll, 'id' | 'createdAt' | 'status' | 'voters' | 'voterDetails'>) => Promise<string>;
    votePoll: (pollId: string, optionIndex: number) => Promise<void>;
    getActivePolls: () => Poll[];
    getPollsForUser: () => Poll[];
    endPoll: (pollId: string) => Promise<void>;
}

const PollContext = createContext<PollContextType | undefined>(undefined);

export const PollProvider = ({ children }: { children: ReactNode }) => {
    const [polls, setPolls] = useState<Poll[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const unsubscribe = firestore()
            .collection('polls')
            .orderBy('createdAt', 'desc')
            .onSnapshot(querySnapshot => {
                const fetchedPolls: Poll[] = [];
                querySnapshot.forEach(doc => {
                    const data = doc.data();
                    fetchedPolls.push({
                        id: doc.id,
                        question: data.question,
                        options: data.options || [],
                        voters: data.voters || [],
                        voterDetails: data.voterDetails || [],
                        duration: data.duration,
                        endsAt: data.endsAt ? data.endsAt.toDate() : new Date(),
                        createdBy: data.createdBy,
                        createdByName: data.createdByName,
                        createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
                        visibility: data.visibility || 'public',
                        department: data.department || '',
                        status: data.status || 'active',
                    });
                });
                setPolls(fetchedPolls);
                setLoading(false);
            }, error => {
                console.error('Error fetching polls:', error);
                setLoading(false);
            });

        return () => unsubscribe();
    }, []);

    const addPoll = async (data: Omit<Poll, 'id' | 'createdAt' | 'status' | 'voters' | 'voterDetails'>): Promise<string> => {
        try {
            const endsAt = new Date();
            endsAt.setHours(endsAt.getHours() + data.duration);

            const docRef = await firestore().collection('polls').add({
                question: data.question,
                options: data.options,
                voters: [],
                voterDetails: [],
                duration: data.duration,
                endsAt: firestore.Timestamp.fromDate(endsAt),
                createdBy: user?.id || '',
                createdByName: user?.name || 'Unknown',
                createdAt: firestore.FieldValue.serverTimestamp(),
                visibility: data.visibility,
                department: data.department,
                status: 'active',
            });
            return docRef.id;
        } catch (error) {
            console.error('Error creating poll:', error);
            Alert.alert('Error', 'Could not create poll.');
            throw error;
        }
    };

    const votePoll = async (pollId: string, optionIndex: number) => {
        if (!user) return;
        try {
            const pollRef = firestore().collection('polls').doc(pollId);
            const pollDoc = await pollRef.get();
            if (!pollDoc.exists) return;

            const data = pollDoc.data();
            const voters = data?.voters || [];

            if (voters.includes(user.id)) {
                Alert.alert('Already Voted', 'You have already voted on this poll.');
                return;
            }

            const options = data?.options || [];
            if (optionIndex >= 0 && optionIndex < options.length) {
                options[optionIndex].votes = (options[optionIndex].votes || 0) + 1;
            }

            await pollRef.update({
                options,
                voters: firestore.FieldValue.arrayUnion(user.id),
                voterDetails: firestore.FieldValue.arrayUnion({
                    userId: user.id,
                    userName: user.name || 'Unknown',
                    optionIndex,
                }),
            });
        } catch (error) {
            console.error('Error voting:', error);
            Alert.alert('Error', 'Could not record your vote.');
        }
    };

    const getActivePolls = () => {
        const now = new Date();
        return polls.filter(p => p.status === 'active' && new Date(p.endsAt) > now);
    };

    const getPollsForUser = () => {
        const activePolls = getActivePolls();
        if (!user) return [];

        if (user.role === 'admin') return activePolls;

        return activePolls.filter(p =>
            p.visibility === 'public' ||
            (p.visibility === 'restricted' && p.department === user.department)
        );
    };

    const endPoll = async (pollId: string) => {
        try {
            await firestore().collection('polls').doc(pollId).update({
                status: 'ended',
            });
        } catch (error) {
            console.error('Error ending poll:', error);
            Alert.alert('Error', 'Could not end poll.');
        }
    };

    return (
        <PollContext.Provider value={{
            polls,
            loading,
            addPoll,
            votePoll,
            getActivePolls,
            getPollsForUser,
            endPoll,
        }}>
            {children}
        </PollContext.Provider>
    );
};

export const usePolls = () => {
    const context = useContext(PollContext);
    if (!context) {
        throw new Error('usePolls must be used within a PollProvider');
    }
    return context;
};
