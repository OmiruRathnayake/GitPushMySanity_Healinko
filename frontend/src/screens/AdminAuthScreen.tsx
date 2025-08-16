import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';

type RootStackParamList = {
    Login: undefined;
    AdminAuth: undefined;
    MainApp: { role: string };
};
type AdminAuthScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList, params?: RootStackParamList[keyof RootStackParamList]) => void;
    goBack: () => void;
};

const AdminAuthScreen = () => {
    const navigation = useNavigation<AdminAuthScreenNavigationProp>();
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [adminId, setAdminId] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleAuth = async () => {
        setIsLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        if (isRegisterMode) {
            if (!adminId || !fullName || !email || !password || !confirmPassword) {
                setErrorMessage('Please fill all fields.');
                setIsLoading(false);
                return;
            }
            if (password !== confirmPassword) {
                setErrorMessage('Passwords do not match.');
                setIsLoading(false);
                return;
            }

            try {
                await apiClient.post('/admin/register', { adminId, fullName, email, password });
                setSuccessMessage('Registration successful! Please login.');
                setIsRegisterMode(false);
                setAdminId('');
                setFullName('');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
            } catch (error: any) {
                console.error('Admin registration error:', error.response?.data || error.message);
                setErrorMessage(error.response?.data?.message || 'Registration failed. Try again.');
            } finally {
                setIsLoading(false);
            }

        } else {
            if (!adminId || !password) {
                setErrorMessage('Please enter Admin ID and password.');
                setIsLoading(false);
                return;
            }

            try {
                const response = await apiClient.post('/login', { userId: adminId, password, role: 'admin' });
                const { token, role: returnedRole } = response.data;
                await Keychain.setGenericPassword(returnedRole, token, { service: 'userToken' });
                Alert.alert('Success', 'Admin login successful!');
                navigation.navigate('MainApp', { role: returnedRole });
            } catch (error: any) {
                console.error('Admin login error:', error.response?.data || error.message);
                setErrorMessage(error.response?.data?.message || 'Login failed. Invalid credentials.');
            } finally {
                setIsLoading(false);
            }
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {isLoading && <LoadingOverlay message={isRegisterMode ? "Registering admin..." : "Logging in admin..."} />}
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>

            <View style={styles.card}>
                <Text style={styles.title}>{isRegisterMode ? 'Admin Register' : 'Admin Login'}</Text>
                {errorMessage ? <Text style={styles.errorMessage}>{errorMessage}</Text> : null}
                {successMessage ? <Text style={styles.successMessage}>{successMessage}</Text> : null}
                <TextInput
                    style={styles.input}
                    placeholder="Admin ID"
                    value={adminId}
                    onChangeText={setAdminId}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholderTextColor="#999"
                />
                {isRegisterMode && (
                    <>
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            value={fullName}
                            onChangeText={setFullName}
                            placeholderTextColor="#999"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            placeholderTextColor="#999"
                        />
                    </>
                )}
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholderTextColor="#999"
                />
                {isRegisterMode && (
                    <TextInput
                        style={styles.input}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        placeholderTextColor="#999"
                    />
                )}
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleAuth}
                    disabled={isLoading}
                >
                    <Text style={styles.buttonText}>{isRegisterMode ? 'Register' : 'Login'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsRegisterMode(!isRegisterMode)} style={styles.toggleAuthButton}>
                    <Text style={styles.toggleAuthText}>
                        {isRegisterMode ? 'Already have an account? Login' : 'New Admin? Register here'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F2F2F7',
        padding: 20,
    },
    backButton: {
        position: 'absolute',
        top: 60,
        left: 20,
        zIndex: 1,
    },
    backButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#AF52DE',
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 30,
        width: '90%',
        maxWidth: 400,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#AF52DE',
        marginBottom: 25,
    },
    errorMessage: {
        color: '#D32F2F',
        marginBottom: 10,
        textAlign: 'center',
    },
    successMessage: {
        color: '#34C759',
        marginBottom: 10,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        padding: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        marginBottom: 15,
        fontSize: 16,
        color: '#333',
    },
    button: {
        width: '100%',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        backgroundColor: '#AF52DE',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
    },
    toggleAuthButton: {
        marginTop: 20,
    },
    toggleAuthText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#AF52DE',
    },
});

export default AdminAuthScreen;