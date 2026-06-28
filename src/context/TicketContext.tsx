import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import { useAuth, UserRole } from './AuthContext';
import { Alert } from 'react-native';

export type TicketStatus = 'Pending' | 'In Progress' | 'Resolved' | 'Open';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Comment {
    id: string;
    ticketId: string;
    text: string;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
    createdAt: Date;
}

export interface Ticket {
    id: string;
    title: string;
    description: string;
    category: string;
    location: string;
    status: TicketStatus;
    priority: TicketPriority;
    createdAt: Date;
    updatedAt: Date;
    raisedBy: string; // User ID
    raisedByName?: string; // User Name (Display)
    isAnonymous: boolean;
    evidenceUrl?: string; // URL from Firebase Storage
    attachments?: string[];
    resolutionNotes?: string;
    visibility?: 'public' | 'restricted';
    displayId?: string;
}

interface TicketContextType {
    tickets: Ticket[];
    loading: boolean;
    addTicket: (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<string>;
    updateTicketStatus: (id: string, status: TicketStatus, notes?: string) => Promise<void>;
    updateTicketPriority: (id: string, priority: TicketPriority) => Promise<void>;
    updateTicket: (id: string, updates: Partial<Ticket>) => Promise<void>;
    addComment: (ticketId: string, text: string) => Promise<void>;
    getComments: (ticketId: string) => Promise<Comment[]>;
    getTicketsByUser: (userId: string) => Ticket[];
    getTicketsByDept: (dept: string) => Ticket[];
    getPublicTickets: () => Ticket[];
    refreshTickets: () => void;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export const TicketProvider = ({ children }: { children: ReactNode }) => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    // Fetch tickets from Firestore
    useEffect(() => {
        const unsubscribe = firestore()
            .collection('tickets')
            .orderBy('createdAt', 'desc')
            .onSnapshot(querySnapshot => {
                const fetchedTickets: Ticket[] = [];
                querySnapshot.forEach(documentSnapshot => {
                    const data = documentSnapshot.data();
                    fetchedTickets.push({
                        id: documentSnapshot.id,
                        title: data.title,
                        description: data.description,
                        category: data.category,
                        location: data.location,
                        status: data.status,
                        priority: data.priority,
                        createdAt: data.createdAt ? data.createdAt.toDate() : new Date(), // Convert Timestamp to Date
                        updatedAt: data.updatedAt ? data.updatedAt.toDate() : new Date(),
                        raisedBy: data.raisedBy,
                        raisedByName: data.raisedByName,
                        isAnonymous: data.isAnonymous,
                        evidenceUrl: data.evidenceUrl,
                        attachments: data.attachments,
                        resolutionNotes: data.resolutionNotes,
                        displayId: data.displayId,
                        visibility: data.visibility || 'restricted',
                    });
                });
                setTickets(fetchedTickets);
                setLoading(false);
            }, error => {
                console.error("Error fetching tickets: ", error);
                setLoading(false);
            });

        return () => unsubscribe();
    }, []);

    const addTicket = async (ticketData: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<string> => {
        try {
            // Generate Short ID
            const shortId = `TK-${Math.floor(1000 + Math.random() * 9000)}`;

            // Clean undefined values
            const dataToSave = {
                ...ticketData,
                id: shortId,
                evidenceUrl: ticketData.evidenceUrl || null,
                attachments: ticketData.attachments || [],
                status: 'Open',
                createdAt: firestore.FieldValue.serverTimestamp(),
                updatedAt: firestore.FieldValue.serverTimestamp(),
                raisedByName: user?.name || 'Unknown User',
                visibility: ticketData.visibility || 'restricted',
            };

            await firestore().collection('tickets').add({
                ...dataToSave,
                displayId: shortId
            });
            
            return shortId;
        } catch (error: any) {
            console.error("Error adding ticket: ", error);
            Alert.alert("Error", "Could not submit ticket. Please try again.");
            throw error;
        }
    };

    const updateTicketStatus = async (id: string, status: TicketStatus, notes?: string) => {
        try {
            const updates: any = {
                status,
                updatedAt: firestore.FieldValue.serverTimestamp(),
            };
            if (notes !== undefined) {
                updates.resolutionNotes = notes;
            }
            await firestore().collection('tickets').doc(id).update(updates);
        } catch (error) {
           console.error("Error updating ticket: ", error);
           Alert.alert("Error", "Could not update ticket status.");
        }
    };

    const updateTicketPriority = async (id: string, priority: TicketPriority) => {
        try {
            await firestore().collection('tickets').doc(id).update({
                priority,
                updatedAt: firestore.FieldValue.serverTimestamp(),
            });
        } catch (error) {
           console.error("Error updating priority: ", error);
           Alert.alert("Error", "Could not update ticket priority.");
        }
    };

    const updateTicket = async (id: string, updates: Partial<Ticket>) => {
        try {
            await firestore().collection('tickets').doc(id).update({
                ...updates,
                updatedAt: firestore.FieldValue.serverTimestamp(),
            });
        } catch (error) {
           console.error("Error updating ticket: ", error);
           Alert.alert("Error", "Could not update ticket.");
        }
    };

    const addComment = async (ticketId: string, text: string) => {
        if (!user) return;
        try {
            await firestore()
                .collection('tickets')
                .doc(ticketId)
                .collection('comments')
                .add({
                    text,
                    authorId: user.id,
                    authorName: user.name,
                    authorRole: user.role,
                    createdAt: firestore.FieldValue.serverTimestamp(),
                });
        } catch (error) {
           console.error("Error adding comment: ", error);
           Alert.alert("Error", "Could not add comment.");
        }
    };

    const getComments = async (ticketId: string): Promise<Comment[]> => {
        try {
            const snapshot = await firestore()
                .collection('tickets')
                .doc(ticketId)
                .collection('comments')
                .orderBy('createdAt', 'asc')
                .get();
            
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ticketId,
                text: doc.data().text,
                authorId: doc.data().authorId,
                authorName: doc.data().authorName,
                authorRole: doc.data().authorRole,
                createdAt: doc.data().createdAt?.toDate() || new Date(),
            }));
        } catch (error) {
           console.error("Error fetching comments: ", error);
           return [];
        }
    };

    const getTicketsByUser = (userId: string) => {
        return tickets.filter((t) => t.raisedBy === userId);
    };

    const getTicketsByDept = (dept: string) => {
        // Simple mapping: category matching department name.
        // Also include Public tickets for Dept staff so they are aware of general issues? 
        // Or strictly dept? Let's keep it strictly dept OR Public if we want.
        // For now, let's keep filtering strict for dept work, but maybe Admin sees all.
        return tickets.filter((t) => t.category.includes(dept) || dept === 'Admin'); 
    };

    const getPublicTickets = () => {
        return tickets.filter(t => t.visibility === 'public');
    };
    
    const refreshTickets = () => {
        // No-op since we use onSnapshot, but kept for interface compatibility
    }

    return (
        <TicketContext.Provider value={{ 
            tickets, 
            loading, 
            addTicket, 
            updateTicketStatus, 
            updateTicketPriority,
            updateTicket,
            addComment,
            getComments,
            getTicketsByUser, 
            getTicketsByDept, 
            getPublicTickets,
            refreshTickets 
        }}>
            {children}
        </TicketContext.Provider>
    );
};

export const useTickets = () => {
    const context = useContext(TicketContext);
    if (!context) {
        throw new Error('useTickets must be used within a TicketProvider');
    }
    return context;
};

