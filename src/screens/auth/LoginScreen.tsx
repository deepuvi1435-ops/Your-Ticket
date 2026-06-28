import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth, UserRole } from '../../context/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../../theme/colors';

const RoleTab = ({ role, label, selectedRole, onSelect }: { role: UserRole; label: string; selectedRole: UserRole; onSelect: (role: UserRole) => void }) => (
    <TouchableOpacity
        onPress={() => onSelect(role)}
        style={[
            styles.roleTab,
            selectedRole === role ? styles.roleTabActive : styles.roleTabInactive
        ]}
    >
        <Text
            style={[
                styles.roleTabText,
                selectedRole === role ? styles.roleTabTextActive : styles.roleTabTextInactive
            ]}
        >
            {label}
        </Text>
    </TouchableOpacity>
);

export const LoginScreen = () => {
    const { login } = useAuth();
    const [selectedRole, setSelectedRole] = useState<UserRole>('student');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password.');
            return;
        }

        setLoading(true);
        try {
            await login(email, password, selectedRole);
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Icon name="ticket-outline" size={32} color="white" />
                    </View>
                    <Text style={styles.title}>Campus Access</Text>
                    <Text style={styles.subtitle}>Sign in to manage your tickets.</Text>
                </View>

                {/* Role Selector */}
                <View style={styles.roleSelector}>
                    <RoleTab role="student" label="Student" selectedRole={selectedRole} onSelect={setSelectedRole} />
                    <RoleTab role="staff" label="Staff" selectedRole={selectedRole} onSelect={setSelectedRole} />
                    <RoleTab role="admin" label="Admin" selectedRole={selectedRole} onSelect={setSelectedRole} />
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <View>
                        <Text style={styles.label}>
                            University Email / ID
                        </Text>
                        <View style={styles.inputContainer}>
                            <Icon name="mail-outline" size={20} color={colors.textSecondaryDark} />
                            <TextInput
                                style={styles.input}
                                placeholder={selectedRole === 'student' ? "student@university.edu" : "staff@university.edu"}
                                placeholderTextColor={colors.textSecondaryDark}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>
                    </View>

                    <View>
                        <Text style={styles.label}>
                            Password
                        </Text>
                        <View style={styles.inputContainer}>
                            <Icon name="lock-closed-outline" size={20} color={colors.textSecondaryDark} />
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor={colors.textSecondaryDark}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Icon name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.textSecondaryDark} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* <TouchableOpacity style={styles.forgotPassword}>
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity> */}

                    <TouchableOpacity
                        onPress={handleLogin}
                        style={[styles.loginButton, loading && { opacity: 0.7 }]}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.loginButtonText}>Log In</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                {/* <View style={styles.footer}>
                    <TouchableOpacity style={styles.faceIdButton}>
                        <Icon name="happy-outline" size={20} color={colors.textSecondary} />
                        <Text style={styles.faceIdText}>Log in with Face ID</Text>
                    </TouchableOpacity>

                    <View style={styles.supportContainer}>
                        <Text style={styles.supportText}>Having trouble? </Text>
                        <TouchableOpacity>
                            <Text style={styles.supportLink}>Contact IT Support</Text>
                        </TouchableOpacity>
                    </View>
                </View> */}

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        width: 64,
        height: 64,
        backgroundColor: '#2563EB',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    title: {
        fontSize: 24, // 2xl
        fontWeight: 'bold',
        color: '#0F172A',
    },
    subtitle: {
        color: '#64748B',
        marginTop: 8,
    },
    roleSelector: {
        flexDirection: 'row',
        backgroundColor: '#E2E8F0', // slate-200
        padding: 4,
        borderRadius: 12, // xl
        marginBottom: 32,
    },
    roleTab: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 8, // lg
    },
    roleTabActive: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    roleTabInactive: {
        backgroundColor: 'transparent',
    },
    roleTabText: {
        fontSize: 14,
        fontWeight: '600',
    },
    roleTabTextActive: {
        color: '#0F172A',
    },
    roleTabTextInactive: {
        color: '#64748B',
    },
    form: {
        gap: 16, // space-y-4
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#334155', // slate-700
        marginBottom: 6,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0', // slate-200
        borderRadius: 12, // xl
        paddingHorizontal: 16,
        height: 48,
        marginBottom: 16,
    },
    input: {
        flex: 1,
        marginLeft: 12,
        color: '#0F172A',
        padding: 0,
    },
    forgotPassword: {
        alignItems: 'flex-end',
    },
    forgotPasswordText: {
        color: '#2563EB',
        fontWeight: '500',
    },
    loginButton: {
        backgroundColor: '#2563EB',
        height: 48,
        borderRadius: 12, // xl
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
        marginTop: 16,
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 18,
    },
    footer: {
        marginTop: 32,
        alignItems: 'center',
    },
    faceIdButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
    },
    faceIdText: {
        color: '#64748B',
        marginLeft: 8,
        fontWeight: '500',
    },
    supportContainer: {
        flexDirection: 'row',
    },
    supportText: {
        color: '#64748B',
    },
    supportLink: {
        color: '#2563EB',
        fontWeight: 'bold',
    },
});
