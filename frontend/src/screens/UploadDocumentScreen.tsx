import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, TextInput } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';

// Define the type for the parameters this screen expects
type RouteParams = {
    appointmentId: string;
    requiredDocs: string;
};

// Define the overall RootStackParamList 
// This is necessary for RouteProp to correctly infer the route's parameters
type RootStackParamList = {
    UploadDocument: RouteParams; // Ensure 'UploadDocument' route is defined with its params
    CitizenDashboard: undefined;
};

// Type definition for the navigation prop specific to UploadDocumentScreen
type UploadDocumentScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList) => void;
    goBack: () => void;
};


type UploadDocumentScreenRouteProp = RouteProp<RootStackParamList, 'UploadDocument'>;

const UploadDocumentScreen = () => {
    const navigation = useNavigation<UploadDocumentScreenNavigationProp>();
    const route = useRoute<UploadDocumentScreenRouteProp>();
    const { appointmentId, requiredDocs } = route.params;

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedDocumentType, setSelectedDocumentType] = useState('');
    const [pickedFile, setPickedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

    const parsedRequiredDocs: string[] = requiredDocs ? JSON.parse(requiredDocs) : [];

    const handleDocumentPick = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                copyToCacheDirectory: true,
            });

            if (result.canceled === false && result.assets && result.assets.length > 0) {
                setPickedFile(result.assets[0]);
            }
        } catch (err: any) {
            console.error('Document picker error:', err);
            Alert.alert('Error', 'Failed to pick document: ' + err.message);
        }
    };

    const handleUploadDocument = async () => {
        if (!selectedDocumentType || !pickedFile) {
            Alert.alert('Missing Info', 'Please select a document type and pick a file.');
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            const fileUrl = pickedFile.uri;

            const response = await apiClient.post('/citizen/documents/upload', {
                appointmentId,
                documentType: selectedDocumentType,
                fileUrl: fileUrl,
            });

            Alert.alert('Success', response.data.message);
            setPickedFile(null);
            setSelectedDocumentType('');
            navigation.goBack();
        } catch (err: any) {
            console.error('Error uploading document:', err.response?.data || err.message);
            setError(err.response?.data?.message || 'Failed to upload document.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Uploading document..." />}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Upload Documents</Text>
            </View>

            <ScrollView style={styles.scrollView}>
                {error ? <Text style={styles.errorMessage}>{error}</Text> : null}

                <View style={styles.card}>
                    <Text style={styles.infoText}>For Appointment ID: <Text style={styles.boldText}>{appointmentId}</Text></Text>
                    {parsedRequiredDocs && parsedRequiredDocs.length > 0 && (
                        <View style={styles.requiredDocsContainer}>
                            <Text style={styles.subTitle}>Required Documents:</Text>
                            {parsedRequiredDocs.map((doc, index) => (
                                <Text key={index} style={styles.docItem}>• {doc}</Text>
                            ))}
                        </View>
                    )}

                    <Text style={styles.stepTitle}>Document Type:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g., NIC Copy, Application Form"
                        value={selectedDocumentType}
                        onChangeText={setSelectedDocumentType}
                        placeholderTextColor="#999"
                    />

                    <TouchableOpacity style={styles.pickFileButton} onPress={handleDocumentPick}>
                        <Text style={styles.pickFileButtonText}>
                            {pickedFile ? `Picked: ${pickedFile.name}` : 'Pick Document from Device'}
                        </Text>
                    </TouchableOpacity>
                    {pickedFile && (
                        <Text style={styles.fileName}>
                            Size: {pickedFile.size !== undefined ? (pickedFile.size / 1024).toFixed(2) : 'Unknown'} KB
                        </Text>
                    )}

                    <TouchableOpacity
                        style={styles.uploadButton}
                        onPress={handleUploadDocument}
                        disabled={isLoading || !selectedDocumentType || !pickedFile}
                    >
                        <Text style={styles.uploadButtonText}>Upload Document</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E6F0FF',
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    backButton: {
        marginRight: 20,
    },
    backButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 15,
    },
    errorMessage: {
        color: '#D32F2F',
        textAlign: 'center',
        marginBottom: 15,
        fontSize: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 6,
    },
    infoText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 10,
    },
    boldText: {
        fontWeight: 'bold',
        color: '#333',
    },
    requiredDocsContainer: {
        backgroundColor: '#F0F8FF',
        borderRadius: 10,
        padding: 15,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#007AFF',
    },
    subTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    docItem: {
        fontSize: 15,
        color: '#555',
        marginBottom: 4,
    },
    stepTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    input: {
        width: '100%',
        padding: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        marginBottom: 15,
        fontSize: 16,
    },
    pickFileButton: {
        backgroundColor: '#3498DB',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
    },
    pickFileButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    fileName: {
        fontSize: 14,
        color: '#555',
        textAlign: 'center',
        marginBottom: 15,
    },
    uploadButton: {
        backgroundColor: '#34C759',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    uploadButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
    },
});

export default UploadDocumentScreen;