import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';

type RootStackParamList = {
    Login: undefined;
    AdminAuth: undefined;
    MainApp: { role: string };
};
type LoginScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList, params?: RootStackParamList[keyof RootStackParamList]) => void;
};

const LoginScreen = () => {
    const navigation = useNavigation<LoginScreenNavigationProp>();
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'citizen' | 'officer' | 'pharmacist'>('citizen');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        if (!userId || !password) {
            Alert.alert('Error', 'Please enter a user ID and password.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await apiClient.post('/login', {
                userId,
                password,
                role,
            });

            const { token, role: returnedRole } = response.data;
            await Keychain.setGenericPassword(returnedRole, token, { service: 'userToken' });

            Alert.alert('Success', 'Login successful!');
            navigation.navigate('MainApp', { role: returnedRole });

        } catch (error: any) {
            console.error('Login error:', error.response?.data || error.message);
            Alert.alert('Login Failed', error.response?.data?.message || 'Something went wrong. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Authenticating..." />}
            <Text style={styles.title}>Welcome to Healinko Government Services</Text>
            <TextInput
                style={styles.input}
                placeholder="User ID (e.g., e_ID, Officer_ID)"
                value={userId}
                onChangeText={setUserId}
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="#999"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#999"
            />
            <Text style={styles.roleText}>Select Role:</Text>
            <View style={styles.roleContainer}>
                {['citizen', 'officer', 'pharmacist'].map((r) => (
                    <TouchableOpacity
                        key={r}
                        style={[styles.roleButton, role === r && styles.selectedRoleButton]}
                        onPress={() => setRole(r as 'citizen' | 'officer' | 'pharmacist')}
                    >
                        <Text style={[styles.roleButtonText, role === r && styles.selectedRoleButtonText]}>
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
                <TouchableOpacity
                    style={[styles.roleButton, { backgroundColor: '#AF52DE' }]}
                    onPress={() => navigation.navigate('AdminAuth')}
                >
                    <Text style={[styles.roleButtonText, { color: 'white' }]}>
                        Admin
                    </Text>
                </TouchableOpacity>
            </View>
            <Button title={isLoading ? "Logging in..." : "Login"} onPress={handleLogin} disabled={isLoading} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        height: 50,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: '#fff',
        fontSize: 16,
    },
    roleText: {
        fontSize: 16,
        marginBottom: 10,
        color: '#555',
    },
    roleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 20,
        width: '100%',
        flexWrap: 'wrap',
    },
    roleButton: {
        backgroundColor: '#e0e0e0',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 20,
        margin: 5,
        minWidth: 90,
        alignItems: 'center',
    },
    selectedRoleButton: {
        backgroundColor: '#007bff',
    },
    roleButtonText: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 14,
    },
    selectedRoleButtonText: {
        color: '#fff',
    },
});

export default LoginScreen;