import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';


type RouteParams = {
    appointmentId: string;
    serviceName: string;
};

type RootStackParamList = {
    Feedback: RouteParams; 
    CitizenDashboard: undefined;
    
};

type FeedbackScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList) => void;
    goBack: () => void;
};

type FeedbackScreenRouteProp = RouteProp<RootStackParamList, 'Feedback'>;

const FeedbackScreen = () => {
    const navigation = useNavigation<FeedbackScreenNavigationProp>();
    const route = useRoute<FeedbackScreenRouteProp>();
    const { appointmentId, serviceName } = route.params; 

    const [rating, setRating] = useState(0);
    const [comments, setComments] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmitFeedback = async () => {
        if (rating === 0) {
            Alert.alert('Missing Info', 'Please select a rating (1-5 stars).');
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            const response = await apiClient.post('/citizen/feedback', {
                appointmentId,
                rating,
                comments,
            });
            Alert.alert('Success', response.data.message);
            navigation.goBack();
        } catch (err: any) {
            console.error('Error submitting feedback:', err.response?.data || err.message);
            setError(err.response?.data?.message || 'Failed to submit feedback.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Submitting feedback..." />}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Provide Feedback</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.infoText}>For Service: <Text style={styles.boldText}>{serviceName}</Text></Text>
                <Text style={styles.infoText}>Appointment ID: <Text style={styles.boldText}>{appointmentId}</Text></Text>

                <Text style={styles.ratingLabel}>Rate your experience (1-5 stars):</Text>
                <View style={styles.ratingContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                            <Text style={[styles.star, rating >= star ? styles.starFilled : {}]}>★</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.commentsLabel}>Your Comments (Optional):</Text>
                <TextInput
                    style={styles.commentsInput}
                    placeholder="Tell us about your experience..."
                    multiline
                    numberOfLines={5}
                    value={comments}
                    onChangeText={setComments}
                    placeholderTextColor="#999"
                />

                {error ? <Text style={styles.errorMessage}>{error}</Text> : null}

                <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSubmitFeedback}
                    disabled={isLoading || rating === 0}
                >
                    <Text style={styles.submitButtonText}>Submit Feedback</Text>
                </TouchableOpacity>
            </View>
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
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        marginHorizontal: 15,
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
        marginBottom: 5,
    },
    boldText: {
        fontWeight: 'bold',
        color: '#333',
    },
    ratingLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 20,
        marginBottom: 15,
        textAlign: 'center',
    },
    ratingContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 30,
    },
    star: {
        fontSize: 40,
        color: '#D3D3D3',
        marginHorizontal: 5,
    },
    starFilled: {
        color: '#FFD700',
    },
    commentsLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    commentsInput: {
        width: '100%',
        borderColor: '#E0E0E0',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        textAlignVertical: 'top',
        fontSize: 16,
        color: '#333',
        marginBottom: 20,
    },
    errorMessage: {
        color: '#D32F2F',
        textAlign: 'center',
        marginBottom: 15,
        fontSize: 14,
    },
    submitButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    submitButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
    },
});

export default FeedbackScreen;