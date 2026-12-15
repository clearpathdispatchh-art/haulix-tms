import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, onSnapshot, query, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  AlertCircle, ArrowRight,
  Camera,
  CheckCircle, ChevronRight, Clock, Copy,
  DollarSign, Eye, EyeOff, FileText, Flag, Lock, LogOut, MapPin,
  Navigation, Play, Truck, User, Wifi,
  X
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import { auth, db, storage } from '../../firebase';

type Driver = {
  id: string;
  companyId: string;
  name?: string;
  email?: string;
  truckNo?: string;
  uid?: string;
  [key: string]: any;
};

type Leg = {
  id?: string;
  truckNo?: string;
  from?: string;
  to?: string;
  notes?: string;
  status?: string;
  tripStatus?: string;
  driverPay?: string | number;
  podPhotoUrl?: string;
  [key: string]: any;
};

type Load = {
  id: string;
  containerNo?: string;
  workOrderNo?: string;
  customerName?: string;
  appointmentTime?: string;
  legs: Leg[];
  [key: string]: any;
};

const COMPLETED = ['Completed', 'Delivered'];

// ✅ BACKGROUND LOCATION TASK — must be defined at module scope (outside component)
const BACKGROUND_LOCATION_TASK = 'nexdray-background-location';

if (!TaskManager.isTaskDefined(BACKGROUND_LOCATION_TASK)) {
  TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
    if (error) {
      console.error('Background location error:', error);
      return;
    }
    if (data) {
      const { locations } = data as { locations: Location.LocationObject[] };
      const loc = locations?.[0];
      if (!loc) return;
      try {
        const companyId = await AsyncStorage.getItem('nexdray_companyId');
        const driverId = await AsyncStorage.getItem('nexdray_driverId');
        if (companyId && driverId && db) {
          await updateDoc(doc(db, 'companies', companyId, 'drivers', driverId), {
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
            isTracking: true,
            lastUpdated: Date.now(),
          });
        }
      } catch (e) {
        console.error('Background task Firestore update error:', e);
      }
    }
  });
}

export default function DriverApp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [driverProfile, setDriverProfile] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);
  const [assignedLoads, setAssignedLoads] = useState<Load[]>([]);
  const [selectedLoad, setSelectedLoad] = useState<Load | null>(null);
  const [updating, setUpdating] = useState(false);
  
  // GPS State
  const [isTracking, setIsTracking] = useState(false);

  // POD State
  const [showPODModal, setShowPODModal] = useState(false);
  const [podPhoto, setPodPhoto] = useState<string | null>(null);
  const [receiverName, setReceiverName] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setLoading(true);
      setDriverProfile(null);
      setAssignedLoads([]);
      setSelectedLoad(null);

      if (!user) {
        setLoading(false);
        setAuthLoading(false);
        return;
      }

      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        let companyId = userSnap.exists() ? userSnap.data().companyId : null;
        let foundDriver: Driver | null = null;

        if (companyId) {
          const driversSnap = await getDocs(collection(db, 'companies', companyId, 'drivers'));
          const match = driversSnap.docs.find((d) => {
            const data = d.data();
            return data.uid === user.uid || (data.email || '').toLowerCase() === (user.email || '').toLowerCase();
          });
          if (match) foundDriver = { id: match.id, ...match.data(), companyId };
        }

        if (!foundDriver) {
          const companiesSnap = await getDocs(collection(db, 'companies'));
          for (const company of companiesSnap.docs) {
            const driversSnap = await getDocs(collection(db, 'companies', company.id, 'drivers'));
            const match = driversSnap.docs.find((d) => {
              const data = d.data();
              return data.uid === user.uid || (data.email || '').toLowerCase() === (user.email || '').toLowerCase();
            });
            if (match) {
              companyId = company.id;
              foundDriver = { id: match.id, ...match.data(), companyId: company.id };
              break;
            }
          }
        }

        if (!active) return;
        if (!foundDriver) {
          setAuthError('No driver profile found for this account.');
          await signOut(auth);
          return;
        }
        setDriverProfile(foundDriver);
        setAuthError('');

        // Store IDs for background task use
        await AsyncStorage.setItem('nexdray_companyId', foundDriver.companyId);
        await AsyncStorage.setItem('nexdray_driverId', foundDriver.id);
      } catch (error: any) {
        if (active) setAuthError(error.message || 'Unable to load profile.');
      } finally {
        if (active) {
          setLoading(false);
          setAuthLoading(false);
        }
      }
    });
    return () => { active = false; unsubscribe(); };
  }, []);

  // ✅ Restore tracking state on app launch
  useEffect(() => {
    if (!driverProfile) return;
    const checkTracking = async () => {
      try {
        const started = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
        setIsTracking(started);
      } catch (e) {
        console.warn('checkTracking failed:', e);
      }
    };
    checkTracking();
  }, [driverProfile]);

  useEffect(() => {
    if (!driverProfile?.companyId) return;
    const loadsQuery = query(collection(db, 'companies', driverProfile.companyId, 'loads'));
    const unsubscribe = onSnapshot(loadsQuery, (snapshot) => {
      const allLoads = snapshot.docs.map((item) => ({ id: item.id, ...item.data() })) as Load[];
      const myLoads = allLoads.filter((load) =>
        Array.isArray(load.legs) && load.legs.some((leg) => leg.truckNo === driverProfile.truckNo)
      );
      setAssignedLoads(myLoads);
      setSelectedLoad((current) => current ? myLoads.find((load) => load.id === current.id) || null : null);
    });
    return unsubscribe;
  }, [driverProfile?.companyId, driverProfile?.truckNo]);

  // ✅ BACKGROUND GPS TOGGLE
  const toggleGPS = async () => {
    if (!driverProfile) return;

    if (isTracking) {
      try {
        await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      } catch (e) {
        console.warn('Stop tracking failed:', e);
      }
      await updateDoc(doc(db, 'companies', driverProfile.companyId, 'drivers', driverProfile.id), {
        isTracking: false,
      });
      setIsTracking(false);
      Alert.alert('GPS OFF', 'Background location tracking stopped.');
      return;
    }

    // Request foreground first
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required to track your route.');
      return;
    }

    // Request background (Always Allow)
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') {
      Alert.alert(
        'Background Location Required',
        'Please open Settings → Nexdray Driver → Location → select "Always". Background tracking is required so your dispatcher can see your location while the app is minimized.',
      );
      return;
    }

    try {
      await AsyncStorage.setItem('nexdray_companyId', driverProfile.companyId);
      await AsyncStorage.setItem('nexdray_driverId', driverProfile.id);

      await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
        accuracy: Location.Accuracy.High,
        timeInterval: 15000,
        distanceInterval: 10,
        showsBackgroundLocationIndicator: true,
        pausesUpdatesAutomatically: false,
        activityType: Location.ActivityType.AutomotiveNavigation,
        foregroundService: {
          notificationTitle: 'Nexdray Driver',
          notificationBody: 'Location tracking is active while you are on duty.',
          notificationColor: '#0B0A1F',
        },
      });

      await updateDoc(doc(db, 'companies', driverProfile.companyId, 'drivers', driverProfile.id), {
        isTracking: true,
        lastUpdated: Date.now(),
      });

      setIsTracking(true);
      Alert.alert('GPS ON', 'Background location tracking is active. You can minimize the app or lock your phone — tracking will continue.');
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Failed to start background tracking.');
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) return setAuthError('Please enter your email and password.');
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error: any) {
      setAuthLoading(false);
      setAuthError('Invalid email or password.');
    }
  };

  const handleLogout = async () => {
    try {
      const started = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      if (started) await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    } catch (e) {}
    setIsTracking(false);
    await signOut(auth);
    setSelectedLoad(null);
  };

  const getMyLeg = (load: Load) => (load.legs || []).find((leg) => leg.truckNo === driverProfile?.truckNo);

  const activeLoads = useMemo(() =>
    assignedLoads.filter((load) => {
      const legs = (load.legs || []).filter((leg) => leg.truckNo === driverProfile?.truckNo);
      return legs.some((leg) => !COMPLETED.includes(leg.tripStatus || leg.status || 'Pending'));
    }), [assignedLoads, driverProfile?.truckNo]);

  const completedLoads = useMemo(() =>
    assignedLoads.filter((load) => {
      const legs = (load.legs || []).filter((leg) => leg.truckNo === driverProfile?.truckNo);
      return legs.length > 0 && legs.every((leg) => COMPLETED.includes(leg.tripStatus || leg.status || ''));
    }), [assignedLoads, driverProfile?.truckNo]);

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedLoad || !driverProfile) return;
    const myLeg = getMyLeg(selectedLoad);
    if (!myLeg) return Alert.alert('Error', 'No assigned trip leg found.');

    setUpdating(true);
    try {
      const now = new Date();
      const updatedLegs = selectedLoad.legs.map((leg) => {
        if (leg.id !== myLeg.id) return leg;
        const updated: Leg = { ...leg, tripStatus: newStatus, status: newStatus, lastTripUpdate: now.toISOString() };
        const timestampFields: Record<string, string> = {
          Started: 'startedAt', 'Arrived Pickup': 'arrivedPickupAt', Loaded: 'loadedAt',
          'In Transit': 'inTransitAt', 'Arrived Delivery': 'arrivedDeliveryAt', Delivered: 'deliveredAt',
        };
        if (timestampFields[newStatus]) updated[timestampFields[newStatus]] = now.toLocaleTimeString();
        return updated;
      });

      await updateDoc(doc(db, 'companies', driverProfile.companyId, 'loads', selectedLoad.id), {
        legs: updatedLegs, updatedAt: now.toISOString()
      });
      await updateDoc(doc(db, 'companies', driverProfile.companyId, 'drivers', driverProfile.id), {
        tripStatus: newStatus, lastTripUpdate: now.toISOString()
      });
      setSelectedLoad((current) => current ? { ...current, legs: updatedLegs } : null);
    } catch (error: any) {
      Alert.alert('Update Failed', error.message);
    } finally {
      setUpdating(false);
    }
  };

  const copyDispatch = async () => {
    if (!selectedLoad) return;
    const myLeg = getMyLeg(selectedLoad);
    const currencySymbol = selectedLoad?.currency === 'USD' ? 'US$' : 'C$';
    const text = `🚛 DISPATCH ASSIGNMENT 🚛\n---------------------------\nWork Order: ${selectedLoad?.workOrderNo || 'N/A'}\nContainer: ${selectedLoad?.containerNo || 'TBD'}\nLine: ${selectedLoad?.shippingLine || 'N/A'}\nSize/Weight: ${selectedLoad?.size || 'N/A'} / ${selectedLoad?.weight || 'N/A'}\nPO #: ${selectedLoad?.poNumber || 'N/A'}\nPickup #: ${selectedLoad?.pickupNo || 'N/A'}\nRef #: ${selectedLoad?.customerRefNo || 'N/A'}\nAppointment: ${selectedLoad?.appointmentDate || 'TBD'} at ${selectedLoad?.appointmentTime || 'TBD'}\nCurrency: ${currencySymbol}\n\nROUTING:\n📍 From: ${myLeg?.from || 'N/A'}\n🏁 To: ${myLeg?.to || 'N/A'}\n\nDRIVER INFO:\nDriver: ${myLeg?.driverName || 'TBD'}\nTruck: ${myLeg?.truckNo || 'TBD'}\n${myLeg?.notes ? `\nNotes: ${myLeg.notes}` : ''}\n---------------------------`;
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied!', 'Dispatch assignment copied to clipboard.');
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Permission Denied', 'Camera access is required.');
    
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5, 
    });

    if (!result.canceled) {
      setPodPhoto(result.assets[0].uri);
    }
  };

  const submitPOD = async () => {
    if (!podPhoto) return Alert.alert('Error', 'Please take a photo first.');
    if (!receiverName.trim()) return Alert.alert('Error', 'Please enter the receiver name.');
    if (!selectedLoad || !driverProfile) return;

    setUploading(true);
    const myLeg = getMyLeg(selectedLoad);

    try {
      const response = await fetch(podPhoto);
      const blob = await response.blob();
      const filename = `pod_${Date.now()}.jpg`;
      
      const storageRef = ref(storage, `pod/${driverProfile.companyId}/${selectedLoad.id}/${myLeg.id}/${filename}`);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      const now = new Date();
      const updatedLegs = selectedLoad.legs.map((leg: any) => {
        if (leg.id !== myLeg.id) return leg;
        return {
          ...leg,
          tripStatus: 'Delivered',
          status: 'Delivered',
          podPhotoUrl: downloadURL,
          receiverName: receiverName.trim(),
          deliveredAt: now.toLocaleTimeString(),
          lastTripUpdate: now.toISOString()
        };
      });

      await updateDoc(doc(db, 'companies', driverProfile.companyId, 'loads', selectedLoad.id), {
        legs: updatedLegs, updatedAt: now.toISOString()
      });

      await updateDoc(doc(db, 'companies', driverProfile.companyId, 'drivers', driverProfile.id), {
        tripStatus: 'Delivered',
        podPhotoUrl: downloadURL,
        receiverName: receiverName.trim(),
        lastTripUpdate: now.toISOString()
      });

      setSelectedLoad((curr: any) => ({ ...curr, legs: updatedLegs }));
      setShowPODModal(false);
      setPodPhoto(null);
      setReceiverName('');
      Alert.alert('Success', 'POD uploaded successfully!');
      
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <View style={styles.loadingScreen}><ActivityIndicator size="large" color="#8b5cf6" /><Text style={styles.loadingText}>Loading NexDray...</Text></View>;

  if (!driverProfile) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.loginContainer}>
        <View style={styles.glowPurple} />
        <View style={styles.glowIndigo} />
        <View style={styles.loginCard}>
          <View style={styles.onlineStatus}><Wifi size={15} color="#10b981" /><Text style={styles.onlineText}>ONLINE</Text></View>
          <View style={styles.brand}>
            <View style={styles.logoRow}>
              <Image source={require('../../assets/images/nexdray-logo.png')} style={{ width: 44, height: 44, borderRadius: 10 }} resizeMode="contain" />
              <Text style={styles.logoText}>NEXDRAY</Text>
            </View>
            <Text style={styles.title}>Driver Portal</Text>
            <Text style={styles.subtitle}>Sign in with your driver credentials</Text>
          </View>
          {!!authError && <View style={styles.errorBox}><AlertCircle size={17} color="#ef4444" /><Text style={styles.errorText}>{authError}</Text></View>}
          
          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View style={styles.inputWrapper}>
            <User size={17} color="#64748b" />
            <TextInput style={styles.input} placeholder="driver@company.com" placeholderTextColor="#64748b" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          </View>
          
          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.inputWrapper}>
            <Lock size={17} color="#64748b" />
            <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#64748b" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={authLoading}>
            <LinearGradient colors={['#7c3aed', '#9333ea']} style={styles.gradientButton}>
              {authLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>SIGN IN TO WORKSPACE</Text>}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ========== DETAILS VIEW ==========
  if (selectedLoad) {
    const myLeg = getMyLeg(selectedLoad);
    const currentStatus = myLeg?.tripStatus || myLeg?.status || 'Planned';
    const pay = myLeg?.driverPay ? parseFloat(myLeg.driverPay.toString()).toFixed(2) : '23.00';
    const currencySymbol = selectedLoad?.currency === 'USD' ? 'US$' : 'C$';

    const statusActions = [
      { label: 'Start Trip', status: 'Started', color: '#3b82f6', Icon: Play },
      { label: 'Reached Pickup', status: 'Arrived Pickup', color: '#06b6d4', Icon: MapPin },
      { label: 'Loaded', status: 'Loaded', color: '#14b8a6', Icon: FileText },
      { label: 'In Transit', status: 'In Transit', color: '#6366f1', Icon: Truck },
      { label: 'Arrived Delivery', status: 'Arrived Delivery', color: '#f97316', Icon: MapPin },
    ];

    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelectedLoad(null)} style={styles.backButton}>
            <ChevronRight size={20} color="#fff" style={{ transform: [{ rotate: '180deg' }] }} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Dispatch Details</Text>
          <TouchableOpacity onPress={handleLogout}><LogOut size={21} color="#94a3b8" /></TouchableOpacity>
        </View>

        <ScrollView>
          <LinearGradient colors={['#2563eb', '#4f46e5']} style={styles.detailBanner}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
              <View>
                <Text style={styles.bannerTitle}>🚛 DISPATCH</Text>
                <Text style={styles.bannerText}>WO: {selectedLoad.workOrderNo || 'N/A'}</Text>
                <Text style={styles.bannerText}>Container: {selectedLoad.containerNo || 'N/A'}</Text>
              </View>
              {myLeg?.to && (
                <TouchableOpacity 
                  onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(myLeg.to)}`)}
                  style={{backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 4}}
                >
                  <Navigation size={14} color="#fff" />
                  <Text style={{color: '#fff', fontSize: 12, fontWeight: 'bold'}}>Navigate</Text>
                </TouchableOpacity>
              )}
            </View>
          </LinearGradient>

          <View style={styles.detailContent}>
            <View style={styles.payBox}>
              <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
                <DollarSign size={18} color="#10b981" />
                <Text style={{color: '#10b981', fontWeight: 'bold'}}>Your Pay</Text>
              </View>
              <Text style={{color: '#10b981', fontSize: 24, fontWeight: '900'}}>{currencySymbol}{pay}</Text>
            </View>

            <View style={styles.assignmentCard}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
                <View style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
                  <FileText size={16} color="#3b82f6" />
                  <Text style={{color: '#64748b', fontWeight: 'bold', fontSize: 11, letterSpacing: 1}}>DISPATCH ASSIGNMENT</Text>
                </View>
                <TouchableOpacity onPress={copyDispatch} style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
                  <Copy size={14} color="#3b82f6" />
                  <Text style={{color: '#3b82f6', fontWeight: 'bold', fontSize: 12}}>Copy</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.assignmentTextContainer}>
                <Text style={styles.assignmentText}>
                  {`Work Order: ${selectedLoad?.workOrderNo || 'N/A'}\nContainer: ${selectedLoad?.containerNo || 'TBD'}\nLine: ${selectedLoad?.shippingLine || 'N/A'}\nSize/Weight: ${selectedLoad?.size || 'N/A'} / ${selectedLoad?.weight || 'N/A'}\nPO #: ${selectedLoad?.poNumber || 'N/A'}\nPickup #: ${selectedLoad?.pickupNo || 'N/A'}\nRef #: ${selectedLoad?.customerRefNo || 'N/A'}\nAppointment: ${selectedLoad?.appointmentDate || 'TBD'} at ${selectedLoad?.appointmentTime || 'TBD'}\nCurrency: ${currencySymbol}\n\nROUTING:\n📍 From: ${myLeg?.from || 'N/A'}\n🏁 To: ${myLeg?.to || 'N/A'}\n\nDRIVER INFO:\nDriver: ${myLeg?.driverName || 'TBD'}\nTruck: ${myLeg?.truckNo || 'TBD'}\n${myLeg?.notes ? `\nNotes: ${myLeg.notes}` : ''}`}
                </Text>
              </View>
            </View>

            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>CUSTOMER</Text>
              <Text style={styles.detailValue}>{selectedLoad.customerName || 'N/A'}</Text>
            </View>

            <View style={styles.tripLegCard}>
              <View style={styles.badgeRow}>
                <Text style={styles.statusBadge}>ASSIGNED LEG</Text>
                <Text style={styles.statusBadge}>{currentStatus}</Text>
              </View>

              <View style={styles.routeRow}>
                <MapPin size={18} color="#10b981" />
                <Text style={styles.routeText}>{myLeg?.from || 'N/A'}</Text>
                <ArrowRight size={17} color="#94a3b8" />
                <Flag size={18} color="#ef4444" />
                <Text style={styles.routeText}>{myLeg?.to || 'N/A'}</Text>
              </View>

              {!!myLeg?.notes && (
                <View style={styles.notesBox}>
                  <Text style={styles.notesTitle}>DRIVER INSTRUCTIONS</Text>
                  <Text style={styles.notesText}>{myLeg.notes}</Text>
                </View>
              )}

              <Text style={styles.progressTitle}>DELIVERY PROGRESS</Text>

              <View style={styles.actionGrid}>
                {statusActions.map(({ label, status, color, Icon }) => (
                  <TouchableOpacity key={status} disabled={updating} onPress={() => handleUpdateStatus(status)} style={[styles.actionButton, { backgroundColor: color }]}>
                    <Icon size={15} color="#fff" />
                    <Text style={styles.actionText}>{label}</Text>
                  </TouchableOpacity>
                ))}

                {!myLeg?.podPhotoUrl ? (
                  <TouchableOpacity onPress={() => setShowPODModal(true)} style={[styles.actionButton, { backgroundColor: '#10b981' }]}>
                    <CheckCircle size={15} color="#fff" />
                    <Text style={styles.actionText}>Delivery Done (Upload POD)</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => Linking.openURL(myLeg.podPhotoUrl!)} style={[styles.actionButton, { backgroundColor: '#2563eb' }]}>
                    <Eye size={15} color="#fff" />
                    <Text style={styles.actionText}>View Uploaded POD</Text>
                  </TouchableOpacity>
                )}
              </View>
              {updating && <ActivityIndicator color="#fff" style={{ marginTop: 18 }} />}
            </View>
          </View>
        </ScrollView>

        <Modal visible={showPODModal} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
                <Text style={{fontSize: 18, fontWeight: '900', color: '#1e293b'}}>Upload POD</Text>
                <TouchableOpacity onPress={() => setShowPODModal(false)}><X size={24} color="#64748b" /></TouchableOpacity>
              </View>

              {podPhoto ? (
                <Image source={{ uri: podPhoto }} style={{ width: '100%', height: 200, borderRadius: 12, marginBottom: 16 }} />
              ) : (
                <TouchableOpacity onPress={takePhoto} style={{ backgroundColor: '#f1f5f9', height: 200, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16, borderWidth: 2, borderColor: '#cbd5e1', borderStyle: 'dashed' }}>
                  <Camera size={40} color="#94a3b8" />
                  <Text style={{ color: '#64748b', fontWeight: 'bold', marginTop: 8 }}>Tap to take photo</Text>
                </TouchableOpacity>
              )}

              <Text style={{ fontWeight: 'bold', marginBottom: 8, color: '#1e293b' }}>Receiver Name</Text>
              <TextInput 
                style={{ backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, padding: 12, marginBottom: 16 }} 
                placeholder="Enter name..." 
                value={receiverName} 
                onChangeText={setReceiverName} 
              />

              <TouchableOpacity onPress={submitPOD} disabled={uploading} style={{ backgroundColor: '#10b981', padding: 16, borderRadius: 12, alignItems: 'center' }}>
                {uploading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: 'bold' }}>Submit POD</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ========== DASHBOARD VIEW ==========
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <View style={styles.truckIcon}><Truck size={21} color="#fff" /></View>
          <View>
            <Text style={styles.headerTitle}>Nexdray Driver</Text>
            <Text style={styles.headerSubtitle}>Live Dashboard</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={[styles.gpsButton, isTracking ? styles.gpsOn : styles.gpsOff]} onPress={toggleGPS}>
            <View style={[styles.gpsDot, { backgroundColor: isTracking ? '#10b981' : '#94a3b8' }]} />
            <Text style={styles.gpsText}>GPS {isTracking ? 'ON' : 'OFF'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}><LogOut size={21} color="#94a3b8" /></TouchableOpacity>
        </View>
      </View>

      <ScrollView>
        <LinearGradient colors={['#2563eb', '#4f46e5']} style={styles.profileBanner}>
          <View style={styles.profileLine}>
            <User size={18} color="#fff" />
            <Text style={styles.profileName}>{driverProfile.name || 'Driver'}</Text>
          </View>
          <Text style={styles.profileCompany}>IFS TRANSPORT LTD</Text>
          <Text style={styles.profileTruck}>Truck: {driverProfile.truckNo || 'N/A'}</Text>
          <View style={styles.activeCount}>
            <Text style={styles.activeLabel}>ACTIVE</Text>
            <Text style={styles.activeNumber}>{activeLoads.length}</Text>
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={styles.statCard}><Text style={styles.activeStat}>{activeLoads.length}</Text><Text style={styles.statLabel}>ACTIVE</Text></View>
          <View style={styles.statCard}><Text style={styles.completedStat}>{completedLoads.length}</Text><Text style={styles.statLabel}>COMPLETED</Text></View>
        </View>

        <View style={styles.dispatchSection}>
          <Text style={styles.sectionTitle}>ACTIVE DISPATCHES ({activeLoads.length})</Text>

          {activeLoads.length === 0 ? (
            <View style={styles.emptyState}>
              <Truck size={38} color="#94a3b8" />
              <Text style={styles.emptyTitle}>No Active Dispatches</Text>
              <Text style={styles.emptyText}>Wait for your dispatcher to assign loads.</Text>
            </View>
          ) : (
            activeLoads.map((load) => {
              const leg = getMyLeg(load);
              const status = leg?.tripStatus || leg?.status || 'Planned';

              return (
                <TouchableOpacity key={load.id} style={styles.dispatchCard} onPress={() => setSelectedLoad(load)}>
                  <View style={styles.cardTop}>
                    <View>
                      <Text style={styles.containerNumber}>{load.containerNo || 'No Container'}</Text>
                      <Text style={styles.workOrder}>{load.workOrderNo || 'No Work Order'}</Text>
                    </View>
                    <Text style={styles.cardStatus}>{status}</Text>
                  </View>

                  <View style={styles.legInfo}>
                    <View style={styles.legDot} />
                    <Text style={styles.legText}>{leg?.from || 'N/A'} → {leg?.to || 'N/A'}</Text>
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.timeRow}>
                      <Clock size={13} color="#94a3b8" />
                      <Text style={styles.timeText}>{load.appointmentTime || 'TBD'}</Text>
                    </View>
                    <View style={styles.viewDetails}>
                      <Text style={styles.viewDetailsText}>View Details</Text>
                      <ChevronRight size={16} color="#3b82f6" />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>COMPLETED DISPATCHES ({completedLoads.length})</Text>

          {completedLoads.map((load) => (
            <TouchableOpacity key={load.id} style={styles.dispatchCard} onPress={() => setSelectedLoad(load)}>
              <Text style={styles.containerNumber}>{load.containerNo || 'No Container'}</Text>
              <Text style={styles.workOrder}>{load.workOrderNo || 'No Work Order'}</Text>
              <Text style={styles.completedLabel}><CheckCircle size={13} color="#10b981" /> Completed</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingScreen: { flex: 1, backgroundColor: '#050814', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#94a3b8', marginTop: 12 },
  loginContainer: { flex: 1, backgroundColor: '#050814', justifyContent: 'center', padding: 20 },
  glowPurple: { position: 'absolute', top: -100, left: -100, width: 300, height: 300, backgroundColor: '#251443', borderRadius: 150 },
  glowIndigo: { position: 'absolute', bottom: -100, right: -100, width: 300, height: 300, backgroundColor: '#171947', borderRadius: 150 },
  loginCard: { backgroundColor: '#0d1117', borderRadius: 30, padding: 25, borderWidth: 1, borderColor: '#1e293b' },
  onlineStatus: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 24 },
  onlineText: { color: '#10b981', fontWeight: '900', letterSpacing: 3 },
  brand: { alignItems: 'center', marginBottom: 35 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 25 },
  logoText: { color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: 3 },
  title: { color: '#fff', fontSize: 27, fontWeight: '900' },
  subtitle: { color: '#94a3b8', marginTop: 8, fontSize: 15 },
  errorBox: { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#35151b', borderRadius: 10, marginBottom: 20 },
  errorText: { color: '#f87171', flex: 1, fontSize: 12 },
  label: { color: '#94a3b8', fontSize: 11, fontWeight: '900', letterSpacing: 2, marginBottom: 9, marginTop: 17 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#050814', borderWidth: 1, borderColor: '#263449', borderRadius: 13, paddingHorizontal: 14 },
  input: { flex: 1, color: '#fff', paddingVertical: 17, fontSize: 15 },
  loginButton: { marginTop: 30, borderRadius: 13, overflow: 'hidden' },
  gradientButton: { padding: 19, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '900', letterSpacing: 1 },
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingTop: Platform.OS === 'ios' ? 58 : 18, backgroundColor: '#1e293b' },
  headerBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  truckIcon: { backgroundColor: '#2563eb', padding: 9, borderRadius: 12 },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '900' },
  headerSubtitle: { color: '#94a3b8', fontSize: 11 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  gpsButton: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  gpsOn: { backgroundColor: '#064e3b' },
  gpsOff: { backgroundColor: '#334155' },
  gpsDot: { width: 8, height: 8, borderRadius: 4 },
  gpsText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  profileBanner: { padding: 20 },
  profileLine: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileName: { color: '#fff', fontSize: 19, fontWeight: '900' },
  profileCompany: { color: '#e0e7ff', marginTop: 8, fontSize: 12 },
  profileTruck: { color: '#e0e7ff', marginTop: 5, fontSize: 12 },
  activeCount: { position: 'absolute', right: 20, top: 18, alignItems: 'flex-end' },
  activeLabel: { color: '#dbeafe', fontSize: 10, fontWeight: '900' },
  activeNumber: { color: '#fff', fontSize: 27, fontWeight: '900' },
  statsRow: { flexDirection: 'row', gap: 12, padding: 16 },
  statCard: { flex: 1, backgroundColor: '#1e293b', borderRadius: 14, padding: 18, alignItems: 'center' },
  activeStat: { color: '#3b82f6', fontSize: 28, fontWeight: '900' },
  completedStat: { color: '#10b981', fontSize: 28, fontWeight: '900' },
  statLabel: { color: '#cbd5e1', fontSize: 11, fontWeight: '900' },
  dispatchSection: { padding: 16, paddingBottom: 40 },
  sectionTitle: { color: '#64748b', fontSize: 12, fontWeight: '900', letterSpacing: 1, marginBottom: 14 },
  emptyState: { backgroundColor: '#fff', borderRadius: 15, padding: 30, alignItems: 'center' },
  emptyTitle: { color: '#334155', fontWeight: '900', marginTop: 12 },
  emptyText: { color: '#94a3b8', marginTop: 5, fontSize: 12 },
  dispatchCard: { backgroundColor: '#1e293b', borderRadius: 15, padding: 16, marginBottom: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  containerNumber: { color: '#fff', fontSize: 18, fontWeight: '900' },
  workOrder: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
  cardStatus: { backgroundColor: '#2563eb', color: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, fontSize: 10, overflow: 'hidden' },
  legInfo: { flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: '#334155', paddingVertical: 17 },
  legDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981' },
  legText: { color: '#cbd5e1', fontSize: 12, flex: 1 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 13 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeText: { color: '#94a3b8', fontSize: 11 },
  viewDetails: { flexDirection: 'row', alignItems: 'center' },
  viewDetailsText: { color: '#3b82f6', fontSize: 12, fontWeight: '900' },
  completedLabel: { color: '#10b981', marginTop: 12, fontWeight: 'bold' },
  backButton: { flexDirection: 'row', alignItems: 'center' },
  backText: { color: '#fff', fontWeight: 'bold' },
  detailBanner: { padding: 22 },
  bannerTitle: { color: '#fff', fontSize: 20, fontWeight: '900' },
  bannerText: { color: '#dbeafe', marginTop: 5 },
  detailContent: { padding: 16, gap: 16 },
  payBox: { backgroundColor: '#064e3b', padding: 16, borderRadius: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#065f46' },
  assignmentCard: { backgroundColor: '#fff', padding: 16, borderRadius: 13, borderWidth: 1, borderColor: '#e2e8f0' },
  assignmentTextContainer: { backgroundColor: '#f8fafc', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  assignmentText: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 10, color: '#334155', lineHeight: 16 },
  detailBox: { backgroundColor: '#fff', padding: 16, borderRadius: 13, borderWidth: 1, borderColor: '#e2e8f0' },
  detailLabel: { color: '#64748b', fontSize: 11, fontWeight: '900' },
  detailValue: { color: '#1e293b', fontSize: 15, fontWeight: 'bold', marginTop: 5 },
  tripLegCard: { backgroundColor: '#1e293b', padding: 16, borderRadius: 15 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  statusBadge: { backgroundColor: '#2563eb', color: '#fff', padding: 7, borderRadius: 10, overflow: 'hidden', fontSize: 11, fontWeight: 'bold' },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 20 },
  routeText: { color: '#fff', flex: 1, fontSize: 11 },
  notesBox: { backgroundColor: '#fef3c7', padding: 12, borderRadius: 9, marginBottom: 18 },
  notesTitle: { color: '#92400e', fontSize: 10, fontWeight: '900' },
  notesText: { color: '#92400e', marginTop: 5 },
  progressTitle: { color: '#94a3b8', fontSize: 11, fontWeight: '900', marginBottom: 12 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 11, borderRadius: 9 },
  actionText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
});