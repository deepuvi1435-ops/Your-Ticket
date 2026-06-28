import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image, KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTickets, type Comment } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/dateFormatter';

export const TicketDetailScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { ticketId } = route.params;
    const { tickets, updateTicketStatus, updateTicketPriority, addComment, getComments } = useTickets();
    const { user } = useAuth();

    const ticket = tickets.find(t => t.id === ticketId);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState<Comment[]>([]);
    const [loadingComments, setLoadingComments] = useState(true);
    const [isStatusOpen, setStatusOpen] = useState(false);
    const [isPriorityOpen, setPriorityOpen] = useState(false);

    // Load comments
    useEffect(() => {
        if (ticketId) {
            loadComments();
        }
    }, [ticketId]);

    const loadComments = async () => {
        setLoadingComments(true);
        const fetchedComments = await getComments(ticketId);
        setComments(fetchedComments);
        setLoadingComments(false);
    };

    // Handlers
    const handleStatusUpdate = async (newStatus: any) => {
        if (ticket) {
            await updateTicketStatus(ticket.id, newStatus);
            setStatusOpen(false);
        }
    };

    const handlePriorityUpdate = async (newPriority: any) => {
        if (ticket) {
            await updateTicketPriority(ticket.id, newPriority);
            setPriorityOpen(false);
        }
    };

    const handleAddComment = async () => {
        if (commentText.trim() && ticket) {
            await addComment(ticket.id, commentText.trim());
            setCommentText('');
            loadComments(); // Refresh comments
        }
    };

    const handleCloseTicket = async () => {
        if (ticket) {
            await updateTicketStatus(ticket.id, 'Resolved');
        }
    };

    if (!ticket) return null;

    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';
    const isOwner = user?.id === ticket.raisedBy;
    const canEdit = isStaff || isAdmin;
    const canComment = isOwner || isStaff || isAdmin;

    // Build attachments array from evidenceUrl and attachments
    const attachments: string[] = [];
    if (ticket.evidenceUrl) attachments.push(ticket.evidenceUrl);
    if (ticket.attachments) {
        ticket.attachments.forEach(url => {
            // Avoid adding the main evidenceUrl again if it's already in the attachments list
            if (url !== ticket.evidenceUrl && !attachments.includes(url)) {
                attachments.push(url);
            }
        });
    }

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const getRoleColor = (role: string | null | undefined) => {
        switch (role) {
            case 'admin': return { bg: '#FEF3C7', text: '#D97706' };
            case 'staff': return { bg: '#DBEAFE', text: '#2563EB' };
            default: return { bg: '#E2E8F0', text: '#475569' };
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
                    <Icon name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Ticket #{ticket.displayId || ticket.id}</Text>
                <View style={styles.headerButton} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Title */}
                <Text style={styles.title}>{ticket.title}</Text>
                <View style={styles.metaRow}>
                    <Icon name="location-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.metaText}>{ticket.category} • {ticket.location}</Text>
                    <Text style={[styles.metaText, { marginLeft: 8 }]}>• {formatDate(new Date(ticket.createdAt))}</Text>
                </View>

                {/* Status & Priority Selectors (Admin/Dept) - Disabled if Resolved */}
                {canEdit && (
                    <View style={[styles.statusRow, ticket.status === 'Resolved' && { opacity: 0.6 }]}>
                        {/* Status Selector */}
                        <View style={styles.statusItem}>
                            <Text style={styles.label}>Status</Text>
                            <TouchableOpacity 
                                style={[styles.selector, ticket.status === 'Resolved' && { backgroundColor: '#F1F5F9' }]}
                                onPress={() => ticket.status !== 'Resolved' && setStatusOpen(!isStatusOpen)}
                                disabled={ticket.status === 'Resolved'}
                            >
                                <View style={styles.row}>
                                    <View style={[styles.statusDot, 
                                        ticket.status === 'Open' ? styles.bgBlue :
                                        ticket.status === 'In Progress' ? styles.bgOrange :
                                        ticket.status === 'Resolved' ? styles.bgGreen : styles.bgSlate
                                    ]} />
                                    <Text style={styles.selectorText}>{ticket.status}</Text>
                                </View>
                                {ticket.status !== 'Resolved' && (
                                    <Icon name={isStatusOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.textSecondaryDark} />
                                )}
                            </TouchableOpacity>
                            {isStatusOpen && (
                                <View style={styles.dropdownList}>
                                    {['Open', 'In Progress', 'Resolved', 'Pending'].map((status) => (
                                        <TouchableOpacity 
                                            key={status} 
                                            style={styles.dropdownItem}
                                            onPress={() => handleStatusUpdate(status as any)}
                                        >
                                            <Text style={styles.dropdownText}>{status}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Priority Selector */}
                        <View style={styles.statusItem}>
                            <Text style={styles.label}>Priority</Text>
                            <TouchableOpacity 
                                style={[styles.selector, ticket.status === 'Resolved' && { backgroundColor: '#F1F5F9' }]}
                                onPress={() => ticket.status !== 'Resolved' && setPriorityOpen(!isPriorityOpen)}
                                disabled={ticket.status === 'Resolved'}
                            >
                                <View style={styles.row}>
                                    <View style={{
                                        backgroundColor: 
                                            ticket.priority === 'High' || ticket.priority === 'Urgent' ? '#FEF2F2' : 
                                            ticket.priority === 'Medium' ? '#FFFBEB' : 
                                            '#F0FDF4',
                                        paddingHorizontal: 8,
                                        paddingVertical: 4,
                                        borderRadius: 8,
                                        marginRight: 8
                                    }}>
                                        <Text style={{
                                            fontSize: 12,
                                            fontWeight: 'bold',
                                            color: 
                                                ticket.priority === 'High' || ticket.priority === 'Urgent' ? '#EF4444' : 
                                                ticket.priority === 'Medium' ? '#F59E0B' : 
                                                '#22C55E'
                                        }}>
                                            {ticket.priority || 'Medium'}
                                        </Text>
                                    </View>
                                </View>
                                {ticket.status !== 'Resolved' && (
                                    <Icon name={isPriorityOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.textSecondaryDark} />
                                )}
                            </TouchableOpacity>
                            {isPriorityOpen && (
                                <View style={styles.dropdownList}>
                                    {['Low', 'Medium', 'High', 'Urgent'].map((priority) => (
                                        <TouchableOpacity 
                                            key={priority} 
                                            style={styles.dropdownItem}
                                            onPress={() => handlePriorityUpdate(priority as any)}
                                        >
                                            <Text style={styles.dropdownText}>{priority}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>
                    </View>
                )}

                {/* Submitted By Section */}
                <Text style={styles.label}>Submitted By</Text>
                <View style={styles.userCard}>
                    {ticket.isAnonymous && isAdmin && (
                        <View style={styles.anonymousBanner}>
                            <Icon name="eye-off" size={14} color="#D97706" />
                            <Text style={styles.anonymousText}>Anonymous Submission (Visible to Admin)</Text>
                        </View>
                    )}

                    <View style={styles.userInfo}>
                        <Image
                            source={{ uri: `https://ui-avatars.com/api/?name=${(ticket.isAnonymous && !isAdmin) ? 'Anonymous' : (ticket.raisedByName || 'User')}&background=random` }}
                            style={styles.avatar}
                        />
                        <View style={styles.userDetails}>
                            <Text style={styles.userName}>{ (ticket.isAnonymous && !isAdmin) ? 'Anonymous User' : (ticket.raisedByName || 'Unknown User') }</Text>
                            <Text style={styles.userSubtext}>
                                { (ticket.isAnonymous && !isAdmin) ? 'Hidden' : ticket.location }
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Description */}
                <Text style={styles.label}>Description</Text>
                <View style={styles.descriptionCard}>
                    <Text style={styles.descriptionText}>{ticket.description}</Text>
                </View>

                {/* Attachments */}
                {attachments.length > 0 && (
                    <>
                        <Text style={styles.label}>Attachments ({attachments.length})</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.attachmentsScroll}>
                            {attachments.map((url, index) => (
                                <View key={index} style={styles.attachmentWrapper}>
                                    <Image source={{ uri: url }} style={styles.attachmentImage} />
                                </View>
                            ))}
                        </ScrollView>
                    </>
                )}

                {/* Comments Section (Public) */}
                {canComment && (
                    <View>
                        <View style={styles.notesHeader}>
                            <View style={styles.row}>
                                <Icon name="chatbubbles" size={16} color={colors.textSecondary} />
                                <Text style={styles.notesTitle}>Comments</Text>
                            </View>
                            <View style={styles.publicBadge}>
                                <Text style={styles.publicBadgeText}>Public</Text>
                            </View>
                        </View>

                        {loadingComments ? (
                            <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 20 }} />
                        ) : comments.length > 0 ? (
                            comments.map((comment) => {
                                const roleColors = getRoleColor(comment.authorRole);
                                return (
                                    <View key={comment.id} style={styles.noteItem}>
                                        <View style={[styles.noteAvatar, { backgroundColor: roleColors.bg }]}>
                                            <Text style={{ color: roleColors.text, fontWeight: 'bold', fontSize: 12 }}>
                                                {getInitials(comment.authorName)}
                                            </Text>
                                        </View>
                                        <View style={styles.noteContent}>
                                            <View style={styles.noteHeader}>
                                                <Text style={styles.noteAuthor}>{comment.authorName}</Text>
                                                <Text style={styles.noteTime}>{formatDate(comment.createdAt)}</Text>
                                            </View>
                                            <Text style={styles.noteText}>{comment.text}</Text>
                                        </View>
                                    </View>
                                );
                            })
                        ) : (
                            <View style={styles.noComments}>
                                <Text style={styles.noCommentsText}>No comments yet. Be the first to reply!</Text>
                            </View>
                        )}

                        {/* Add Comment Input - Hidden if Resolved */}
                        {ticket.status !== 'Resolved' && (
                            <View style={styles.addNoteContainer}>
                                <View style={[styles.currentUserAvatar, { backgroundColor: getRoleColor(user?.role).bg }]}>
                                    <Text style={{ color: getRoleColor(user?.role).text, fontWeight: 'bold', fontSize: 10 }}>
                                        {getInitials(user?.name || 'U')}
                                    </Text>
                                </View>
                                <View style={styles.inputWrapper}>
                                    <TextInput
                                        placeholder="Add a comment..."
                                        placeholderTextColor={colors.textSecondaryDark}
                                        style={styles.input}
                                        value={commentText}
                                        onChangeText={setCommentText}
                                    />
                                    <TouchableOpacity onPress={handleAddComment} disabled={!commentText.trim()}>
                                        <Icon name="send" size={16} color={commentText.trim() ? colors.primary : '#CBD5E1'} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                        
                        {ticket.status === 'Resolved' && (
                            <View style={[styles.noComments, { backgroundColor: '#F0FDF4', borderRadius: 12, marginTop: 16 }]}>
                                <Icon name="lock-closed" size={20} color="#16A34A" />
                                <Text style={[styles.noCommentsText, { color: '#166534', marginTop: 8, fontWeight: 'bold' }]}>
                                    This ticket is resolved and locked.
                                </Text>
                            </View>
                        )}
                    </View>
                )}

            </ScrollView>

            {/* Bottom Action Bar - Hidden if Resolved */}
            {canEdit && ticket.status !== 'Resolved' && (
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.bottomBar}
                >
                    <TouchableOpacity style={styles.actionButton}>
                        <Icon name="create" size={20} color={colors.textSecondary} />
                        <Text style={styles.actionButtonText}>Update</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.closeTicketButton} onPress={handleCloseTicket}>
                        <Icon name="checkmark-circle" size={20} color="white" />
                        <Text style={styles.closeTicketText}>Close Ticket</Text>
                    </TouchableOpacity>
                </KeyboardAvoidingView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingTop: 48,
        paddingBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
        zIndex: 10,
    },
    headerButton: {
        padding: 8,
        width: 40,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
        lineHeight: 32,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    metaText: {
        color: '#64748B',
        fontSize: 12,
        marginLeft: 6,
    },
    statusRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 24,
    },
    statusItem: {
        flex: 1,
        zIndex: 100,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
    },
    selector: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    selectorText: {
        color: '#0F172A',
        fontWeight: '500',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    bgBlue: { backgroundColor: '#3B82F6' },
    bgOrange: { backgroundColor: '#F97316' },
    bgGreen: { backgroundColor: '#22C55E' },
    bgSlate: { backgroundColor: '#64748B' },
    dropdownList: {
        position: 'absolute',
        top: 70,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        zIndex: 1000,
    },
    dropdownItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    dropdownText: {
        color: '#0F172A',
    },
    userCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    anonymousBanner: {
        backgroundColor: '#FFFBEB',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        borderRadius: 8,
        marginBottom: 12,
    },
    anonymousText: {
        color: '#D97706',
        fontSize: 12,
        marginLeft: 6,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    userDetails: {
        marginLeft: 12,
    },
    userName: {
        fontWeight: 'bold',
        color: '#0F172A',
        fontSize: 16,
    },
    userSubtext: {
        color: '#64748B',
        fontSize: 12,
    },
    descriptionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    descriptionText: {
        color: '#475569',
        lineHeight: 24,
    },
    attachmentsScroll: {
        marginBottom: 24,
    },
    attachmentWrapper: {
        marginRight: 12,
        borderRadius: 12,
        overflow: 'hidden',
    },
    attachmentImage: {
        width: 120,
        height: 120,
        borderRadius: 12,
    },
    notesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    notesTitle: {
        fontWeight: 'bold',
        color: '#0F172A',
        marginLeft: 8,
    },
    publicBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    publicBadgeText: {
        color: '#16A34A',
        fontSize: 10,
        fontWeight: 'bold',
    },
    noteItem: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    noteAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    noteContent: {
        flex: 1,
        marginLeft: 12,
        backgroundColor: '#FFFFFF',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    noteHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    noteAuthor: {
        fontWeight: 'bold',
        color: '#0F172A',
        fontSize: 13,
    },
    noteTime: {
        color: '#94A3B8',
        fontSize: 11,
    },
    noteText: {
        color: '#475569',
        fontSize: 13,
        lineHeight: 20,
    },
    noComments: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    noCommentsText: {
        color: '#94A3B8',
    },
    addNoteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    currentUserAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputWrapper: {
        flex: 1,
        marginLeft: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        color: '#0F172A',
        padding: 0,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
    },
    actionButtonText: {
        color: '#475569',
        fontWeight: 'bold',
        marginLeft: 8,
    },
    closeTicketButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#22C55E',
    },
    closeTicketText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        marginLeft: 8,
    },
});
