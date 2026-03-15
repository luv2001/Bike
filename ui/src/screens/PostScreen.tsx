import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Geolocation, {
  GeolocationError,
  GeolocationResponse,
} from '@react-native-community/geolocation';
import {
  Asset,
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import PrimaryButton from '../components/PrimaryButton';
import { createVehiclePost, getApiErrorMessage } from '../services/api';

type Coordinates = {
  latitude: number;
  longitude: number;
};

const IMAGE_PICKER_OPTIONS = {
  mediaType: 'photo' as const,
  quality: 0.8 as const,
};

async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location permission',
      message: 'Location is required to tag your vehicle post.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );

  return result === PermissionsAndroid.RESULTS.GRANTED;
}

async function requestCameraPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA,
    {
      title: 'Camera permission',
      message: 'Camera access is required to capture vehicle photos.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );

  return result === PermissionsAndroid.RESULTS.GRANTED;
}

async function requestMediaPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  const permission =
    Platform.Version >= 33
      ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
      : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

  const result = await PermissionsAndroid.request(permission, {
    title: 'Gallery permission',
    message: 'Gallery access is required to select vehicle photos.',
    buttonPositive: 'Allow',
    buttonNegative: 'Deny',
  });

  return result === PermissionsAndroid.RESULTS.GRANTED;
}

function PostScreen() {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState<Asset | null>(null);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImagePickerResponse = useCallback((response: ImagePickerResponse) => {
    if (response.didCancel) {
      return;
    }

    if (response.errorCode) {
      Alert.alert('Image error', response.errorMessage || 'Unable to use selected image.');
      return;
    }

    const pickedImage = response.assets?.[0];
    if (!pickedImage?.uri) {
      Alert.alert('Image error', 'Please select a valid image.');
      return;
    }

    setSelectedImage(pickedImage);
  }, []);

  const handleTakePhoto = useCallback(async () => {
    const isGranted = await requestCameraPermission();
    if (!isGranted) {
      Alert.alert('Permission denied', 'Camera permission is required to take a photo.');
      return;
    }

    const response = await launchCamera({
      ...IMAGE_PICKER_OPTIONS,
      saveToPhotos: false,
      cameraType: 'back',
    });
    handleImagePickerResponse(response);
  }, [handleImagePickerResponse]);

  const handlePickFromGallery = useCallback(async () => {
    const isGranted = await requestMediaPermission();
    if (!isGranted) {
      Alert.alert('Permission denied', 'Gallery permission is required to select photos.');
      return;
    }

    const response = await launchImageLibrary({
      ...IMAGE_PICKER_OPTIONS,
      selectionLimit: 1,
    });
    handleImagePickerResponse(response);
  }, [handleImagePickerResponse]);

  const captureLocation = useCallback(async (): Promise<Coordinates | null> => {
    setIsFetchingLocation(true);
    try {
      const isGranted = await requestLocationPermission();
      if (!isGranted) {
        setLocationError('Location permission denied.');
        return null;
      }

      const position = await new Promise<GeolocationResponse>((resolve, reject) => {
        Geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 5000,
        });
      });

      const nextCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setCoordinates(nextCoordinates);
      setLocationError(null);
      return nextCoordinates;
    } catch (error) {
      const geoError = error as GeolocationError;
      setLocationError(geoError?.message || 'Unable to get your current location.');
      return null;
    } finally {
      setIsFetchingLocation(false);
    }
  }, []);

  useEffect(() => {
    captureLocation();
  }, [captureLocation]);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) {
      return;
    }

    const normalizedVehicleNumber = vehicleNumber.trim();
    const normalizedAmount = amount.trim();
    const normalizedDescription = description.trim();

    if (!selectedImage?.uri) {
      Alert.alert('Missing image', 'Please select or capture a vehicle image.');
      return;
    }

    if (!normalizedVehicleNumber || !normalizedAmount || !normalizedDescription) {
      Alert.alert('Missing details', 'Vehicle number, amount, and description are required.');
      return;
    }

    const parsedAmount = Number(normalizedAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount greater than zero.');
      return;
    }

    let currentCoordinates = coordinates;
    if (!currentCoordinates) {
      currentCoordinates = await captureLocation();
    }

    if (!currentCoordinates) {
      Alert.alert('Location required', 'Unable to fetch location. Please try again.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createVehiclePost({
        vehicleNumber: normalizedVehicleNumber,
        amount: normalizedAmount,
        description: normalizedDescription,
        latitude: currentCoordinates.latitude,
        longitude: currentCoordinates.longitude,
        image: {
          uri: selectedImage.uri,
          type: selectedImage.type,
          fileName: selectedImage.fileName,
        },
      });

      setVehicleNumber('');
      setAmount('');
      setDescription('');
      setSelectedImage(null);
      Alert.alert('Success', 'Post sent for Admin Verification');
    } catch (error) {
      Alert.alert('Submission failed', getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }, [
    amount,
    captureLocation,
    coordinates,
    description,
    isSubmitting,
    selectedImage,
    vehicleNumber,
  ]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Add Vehicle</Text>
      <Text style={styles.subtitle}>Capture details and submit for admin verification.</Text>

      <View style={styles.imageActions}>
        <PrimaryButton
          label="Take Picture"
          onPress={handleTakePhoto}
          style={styles.actionButton}
        />
        <PrimaryButton
          label="Gallery"
          onPress={handlePickFromGallery}
          style={styles.actionButton}
        />
      </View>

      {selectedImage?.uri ? (
        <Image source={{ uri: selectedImage.uri }} style={styles.preview} />
      ) : (
        <View style={styles.previewPlaceholder}>
          <Text style={styles.previewPlaceholderText}>No image selected</Text>
        </View>
      )}

      <Text style={styles.label}>Vehicle Number</Text>
      <TextInput
        value={vehicleNumber}
        onChangeText={setVehicleNumber}
        placeholder="e.g. DL01AB1234"
        placeholderTextColor="#94a3b8"
        style={styles.input}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>Amount</Text>
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="e.g. 1500"
        placeholderTextColor="#94a3b8"
        style={styles.input}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Describe your vehicle and note relevant details."
        placeholderTextColor="#94a3b8"
        style={[styles.input, styles.textArea]}
        multiline
        textAlignVertical="top"
      />

      <View style={styles.locationRow}>
        <Text style={styles.locationText}>
          {coordinates
            ? 'Location captured for this post.'
            : locationError || 'Location not captured yet.'}
        </Text>
        <PrimaryButton
          label={isFetchingLocation ? 'Locating...' : 'Refresh Location'}
          onPress={captureLocation}
          disabled={isFetchingLocation}
          style={styles.locationButton}
        />
      </View>

      <PrimaryButton
        label="Submit"
        onPress={handleSubmit}
        loading={isSubmitting}
        disabled={isSubmitting}
        style={styles.submitButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 120,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
    marginBottom: 18,
  },
  imageActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  actionButton: {
    flex: 1,
  },
  preview: {
    height: 210,
    borderRadius: 14,
    marginBottom: 14,
    backgroundColor: '#cbd5e1',
  },
  previewPlaceholder: {
    height: 210,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e2e8f0',
  },
  previewPlaceholderText: {
    color: '#475569',
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 6,
  },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    color: '#0f172a',
    fontSize: 15,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 110,
    paddingVertical: 12,
  },
  locationRow: {
    marginTop: 2,
    marginBottom: 18,
  },
  locationText: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 10,
  },
  locationButton: {
    minHeight: 42,
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
  },
  submitButton: {
    marginTop: 4,
  },
});

export default PostScreen;
