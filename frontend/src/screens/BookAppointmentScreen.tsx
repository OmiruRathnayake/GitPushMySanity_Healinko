import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Modal } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Calendar } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';
import QRCode from 'react-native-qrcode-svg';

type RootStackParamList = {
    BookAppointment: undefined;
    CitizenDashboard: undefined;
};
type BookAppointmentScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList) => void;
    goBack: () => void;
};

const BookAppointmentScreen = () => {
    const navigation = useNavigation<BookAppointmentScreenNavigationProp>();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [services, setServices] = useState<any[]>([]);
    const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [availableSlots, setAvailableSlots] = useState<any[]>([]);
    const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
    const [confirmationModalVisible, setConfirmationModalVisible] = useState(false);
    const [bookingDetails, setBookingDetails] = useState<any>(null);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        setIsLoading(true);
        setError('');
        try {
            const response = await apiClient.get('/citizen/services');
            setServices(response.data.services);
        } catch (err: any) {
            console.error('Error fetching services:', err);
            setError(err.response?.data?.message || 'Failed to fetch services.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAvailableSlots = async (serviceId: number, date: string) => {
        if (!serviceId || !date) return;
        setIsLoading(true);
        setError('');
        setAvailableSlots([]);
        setSelectedSlotId(null);
        try {
            const response = await apiClient.get(`/citizen/slots?serviceId=${serviceId}&date=${date}`);
            setAvailableSlots(response.data.slots);
        } catch (err: any) {
            console.error('Error fetching slots:', err);
            setError(err.response?.data?.message || 'Failed to fetch available slots.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDateSelect = (day: any) => {
        setSelectedDate(day.dateString);
        if (selectedServiceId) {
            fetchAvailableSlots(selectedServiceId, day.dateString);
        }
    };

    const handleBookAppointment = async () => {
        if (!selectedServiceId || !selectedDate || !selectedSlotId) {
            Alert.alert("Missing Info", "Please select a service, date, and time slot.");
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const selectedSlot = availableSlots.find(s => s.Slot_ID === selectedSlotId);
            const response = await apiClient.post('/citizen/appointments/book', {
                serviceId: selectedServiceId,
                slotId: selectedSlotId,
                appointmentDate: selectedDate,
                appointmentTime: selectedSlot?.Slot_Time,
                bookedOfficerId: selectedSlot?.Officer_ID,
            });
            setBookingDetails(response.data);
            setConfirmationModalVisible(true);

        } catch (err: any) {
            console.error('Appointment booking error:', err.response?.data || err.message);
            setError(err.response?.data?.message || 'Failed to book appointment.');
        } finally {
            setIsLoading(false);
        }
    };

    const getSelectedService = () => {
        return services.find(s => s.Service_ID === selectedServiceId);
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Processing booking..." />}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Book New Appointment</Text>
            </View>

            <ScrollView style={styles.scrollView}>
                {error ? <Text style={styles.errorMessage}>{error}</Text> : null}

                <View style={styles.card}>
                    <Text style={styles.stepTitle}>1. Select Service</Text>
                    {services.length > 0 ? (
                        <Picker
                            selectedValue={selectedServiceId}
                            onValueChange={(itemValue: number | null) => {
                                setSelectedServiceId(itemValue);
                                if (selectedDate && itemValue) {
                                    fetchAvailableSlots(itemValue, selectedDate);
                                }
                            }}
                            style={styles.picker}
                            itemStyle={styles.pickerItem}
                        >
                            <Picker.Item label="Choose a service..." value={null} />
                            {services.map((service) => (
                                <Picker.Item key={service.Service_ID} label={`${service.Service_Name} (${service.Department_Name})`} value={service.Service_ID} />
                            ))}
                        </Picker>
                    ) : (
                        <Text style={styles.infoText}>No services available.</Text>
                    )}
                </View>

                <View style={styles.card}>
                    <Text style={styles.stepTitle}>2. Select Date</Text>
                    <Calendar
                        onDayPress={handleDateSelect}
                        markedDates={selectedDate ? { [selectedDate]: { selected: true, marked: true, selectedColor: '#007AFF' } } : {}}
                        minDate={new Date().toISOString().split('T')[0]}
                        theme={{
                            selectedDayBackgroundColor: '#007AFF',
                            todayTextColor: '#007AFF',
                            arrowColor: '#007AFF',
                            monthTextColor: '#007AFF',
                            textDayHeaderFontWeight: 'bold',
                        }}
                    />
                </View>

                {selectedServiceId && selectedDate && (
                    <View style={styles.card}>
                        <Text style={styles.stepTitle}>3. Select Time Slot</Text>
                        {availableSlots.length > 0 ? (
                            <Picker
                                selectedValue={selectedSlotId}
                                onValueChange={(itemValue: number | null) => setSelectedSlotId(itemValue)}
                                style={styles.picker}
                                itemStyle={styles.pickerItem}
                            >
                                <Picker.Item label="Choose a time slot..." value={null} />
                                {availableSlots.map((slot) => (
                                    <Picker.Item key={slot.Slot_ID} label={`${slot.Slot_Time} (${slot.Max_Capacity - slot.Current_Bookings} available)`} value={slot.Slot_ID} />
                                ))}
                            </Picker>
                        ) : (
                            <Text style={styles.infoText}>No slots available for this service and date.</Text>
                        )}
                    </View>
                )}

                <TouchableOpacity
                    style={styles.bookButton}
                    onPress={handleBookAppointment}
                    disabled={isLoading || !selectedServiceId || !selectedDate || !selectedSlotId}
                >
                    <Text style={styles.bookButtonText}>Confirm Booking</Text>
                </TouchableOpacity>
            </ScrollView>

            <Modal
                animationType="slide"
                transparent={true}
                visible={confirmationModalVisible}
                onRequestClose={() => setConfirmationModalVisible(false)}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Appointment Confirmed! 🎉</Text>
                        {bookingDetails && (
                            <View style={styles.modalContent}>
                                <Text style={styles.modalText}>Service: {getSelectedService()?.Service_Name}</Text>
                                <Text style={styles.modalText}>Date: {bookingDetails.slotDetails.date}</Text>
                                <Text style={styles.modalText}>Time: {bookingDetails.slotDetails.time}</Text>
                                <Text style={styles.modalText}>Reference: <Text style={{fontWeight: 'bold'}}>{bookingDetails.referenceNumber}</Text></Text>
                                <Text style={styles.modalQrLabel}>Show this QR code at the service point:</Text>
                                <View style={styles.qrCodeWrapper}>
                                    <QRCode value={bookingDetails.qrCodeRef} size={150} />
                                </View>
                            </View>
                        )}
                        <TouchableOpacity
                            style={styles.modalCloseButton}
                            onPress={() => {
                                setConfirmationModalVisible(false);
                                navigation.navigate('CitizenDashboard');
                            }}
                        >
                            <Text style={styles.modalCloseButtonText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    stepTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    picker: {
        width: '100%',
        backgroundColor: '#F8F8F8',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        marginBottom: 10,
    },
    pickerItem: {
        fontSize: 16,
        color: '#333',
    },
    infoText: {
        fontSize: 16,
        color: '#777',
        textAlign: 'center',
        marginVertical: 10,
    },
    bookButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    bookButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
    },
    centeredView: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        margin: 20,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 35,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '90%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#34C759',
    },
    modalContent: {
        alignItems: 'flex-start',
        width: '100%',
        marginBottom: 20,
    },
    modalText: {
        fontSize: 16,
        color: '#333',
        marginBottom: 5,
    },
    modalQrLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 15,
        marginBottom: 10,
        color: '#333',
        textAlign: 'center',
        width: '100%',
    },
    qrCodeWrapper: {
        padding: 10,
        backgroundColor: 'white',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        marginBottom: 20,
        alignSelf: 'center',
    },
    modalCloseButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 10,
        paddingHorizontal: 30,
        borderRadius: 10,
    },
    modalCloseButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default BookAppointmentScreen;