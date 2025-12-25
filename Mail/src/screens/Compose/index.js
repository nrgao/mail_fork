import React, { useRef, useState, useEffect, useContext} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  Modal,
  StyleSheet,
  Button
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import styles from './composeStyle';
import {pick} from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { PermissionsAndroid, Platform } from 'react-native';
import {AuthContext} from '../../context';
import { getDisplayName as resolveDisplayName } from '../../native/FilenameResolver';


export function Compose({ navigation, route }) {
  const {dispatch} = useContext(AuthContext);
  const toInputRef = useRef(null);
  const subjectInputRef = useRef(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [attachPickerVisible, setAttachPickerVisible] = useState(false);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState([]);

  const handleBackButton = () => {
    navigation?.goBack();
  };

  useEffect(() => {
  if (route?.params) {
    if (route.params.subject) {
      setSubject(route.params.subject);
    }
    if (route.params.to) {
      setTo(route.params.to);
    }
    if (route.params.sharedFile) {
      const { data, mimeType, fileName, fileNames } = route.params.sharedFile;
      if (data) {
        const getExtFromMime = (mt) => {
          if (!mt) return '';
          const map = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/gif': 'gif',
            'application/pdf': 'pdf',
          };
          return map[mt] || mt.split('/')[1] || '';
        };

        const sanitizeName = (raw, fallback) => {
          if (!raw) return fallback;
          // strip query/hash and decode
          let name = raw.split('?')[0].split('#')[0];
          try { name = decodeURIComponent(name); } catch (_) {}
          // take last path segment
          name = name.split('/').pop() || fallback;
          return name;
        };

        const ensureExt = (name, mt) => {
          const ext = getExtFromMime(mt);
          if (!ext) return name;
          const hasExt = /\.[a-zA-Z0-9]{2,5}$/.test(name);
          return hasExt ? name : `${name}.${ext}`;
        };

        const looksLikeRandomId = (name) => {
          // pure numbers or content-id like strings without extension
          return (/^\d{4,}$/).test(name) || (!/\./.test(name) && name.length >= 6 && /^[a-zA-Z0-9_-]+$/.test(name));
        };

        const buildName = async (uri, index) => {
          // Prefer explicit names from Share Menu
          const explicit = Array.isArray(data) ? (fileNames && fileNames[index]) : fileName;
          let base = explicit;
          // If not provided and it's a content URI, try ContentResolver
          if (!base && typeof uri === 'string' && uri.startsWith('content://')) {
            const display = await resolveDisplayName(uri);
            if (display) base = display;
          }
          // Fallback to sanitized path segment
          base = base || sanitizeName(uri, 'Attachment');
          return ensureExt(base, mimeType);
        };

        const buildAll = async () => {
          if (Array.isArray(data)) {
            const items = await Promise.all(
              data.map(async (uri, index) => ({ uri, type: mimeType, name: await buildName(uri, index) }))
            );
            return items;
          } else {
            const name = await buildName(data, 0);
            return [{ uri: data, type: mimeType, name }];
          }
        };

        buildAll().then((newAttachments) => {
          setAttachments(prev => [...prev, ...newAttachments]);
        });
      }
    }
  }
}, [route?.params]);

  const onAttach = () => {
    setAttachPickerVisible(true);
  };

  const pickFile = async () => {
    try {
      setAttachPickerVisible(false);
      const [res] = await pick();
      console.log('Selected file:', res); 
      setAttachments(prev => [...prev, res]); 
    } catch (err) {
      console.log('File picker error or cancelled:', err);
    }
  };

  const pickPhoto = async () => {
    try {
      setAttachPickerVisible(false);
      const results = await pick({ 
        type: 'image/*',
        allowMultiSelection: true 
      });
      console.log('Selected photos:', results); 
      setAttachments(prev => [...prev, ...results]); 
    } catch (err) {
      console.log('Photo picker error or cancelled:', err);
    }
  };

  const onSend = () => {
    if (!to) {
      alert('Please enter a recipient');
      return;
    }

    const newEmail = {
      id: Date.now().toString(),
      to,
      subject,
      body,
      attachments,
      from: 'test@gmail.com',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };

    console.log({
  DownloadDirectoryPath: RNFS.DownloadDirectoryPath,
  ExternalDirectoryPath: RNFS.ExternalDirectoryPath,
  ExternalStorageDirectoryPath: RNFS.ExternalStorageDirectoryPath,
  DocumentDirectoryPath: RNFS.DocumentDirectoryPath
});

    //const path = RNFS.DownloadDirectoryPath + '/sentEmail.json'; // path in emulator storage
    const path = "/sdcard/Android/data/com.gmailclone/files/sentEmail.json";

    RNFS.writeFile(path, JSON.stringify(newEmail), 'utf8')
      .then(() => console.log('Email saved to', path))
      .catch(err => console.log('Error saving file', err));

    setModalVisible(true);

    setTimeout(() => {
    setModalVisible(false);
    navigation.goBack();
  }, 2200);

    console.log('About to create displayEmail');
    // Add to sent emails via dispatch
    const displayEmail = {
      id: newEmail.id,
      status: 'read',
      headers: {
        subject: newEmail.subject,
        date: newEmail.date,
        from: 'Me',
        to: newEmail.to,
        sender: newEmail.from,
        senderLogo: '',
      },
      body: newEmail.body,
      attachments: attachments.map(att => att.name),
    };
    console.log('Dispatching ADD_SENT_EMAIL with:', displayEmail);
    dispatch({ type: 'ADD_SENT_EMAIL', payload: displayEmail });
    console.log('Dispatch complete');

    setTo('');
    setSubject('');
    setBody('');
    setAttachments([]);
  };

  const Header = () => (
  <View style={styles.headerContainer}>
    <View style={styles.headerLeftContainer}>
      <TouchableOpacity onPress={handleBackButton}>
        <MaterialIcons name="arrow-back" size={25} color="#323232" />
      </TouchableOpacity>
      <Text style={styles.headerText}>Compose</Text>
    </View>

    <View style={styles.headerRightContainer}>
      <TouchableOpacity onPress={onAttach}>
        <MaterialCommunityIcons
          name="attachment"
          size={25}
          style={styles.rightIcon}
          color="#323232"
        />
      </TouchableOpacity>

      <TouchableOpacity onPress={onSend}>
        <MaterialIcons
          name="send"
          size={22}
          style={styles.rightIcon}
          color="#323232"
        />
      </TouchableOpacity>

      <TouchableOpacity>
        <MaterialIcons
          name="more-vert"
          size={25}
          style={styles.rightIcon}
          color="#323232"
        />
      </TouchableOpacity>
    </View>
  </View>
);


  return (

    <SafeAreaView style={styles.container}>
      <Header />
      <View style={styles.bodyWrapper}>
        <View style={styles.contentRow}>
          <View style={styles.infoRow}>
            <Text style={styles.infoTitle}>From</Text>
            <Text style={styles.infoValue}>test@gmail.com</Text>
          </View>
          <MaterialIcons
            name="keyboard-arrow-down"
            size={25}
            style={styles.rightIcon}
            color="gray"
          />
        </View>

        <TouchableWithoutFeedback onPress={() => toInputRef.current?.focus()}>
          <View style={styles.contentRow}>
            <View style={styles.infoRow}>
              <Text style={styles.infoTitle}>To</Text>
              <TextInput
                ref={toInputRef}
                style={[styles.infoValue, { minHeight: 44, paddingVertical: 8 }]}
                placeholder="Enter email address"
                autoCapitalize="none"
                keyboardType="email-address"
                value={to}
                onChangeText={setTo}
              />
            </View>
            <MaterialIcons
              name="keyboard-arrow-down"
              size={25}
              style={styles.rightIcon}
              color="gray"
            />
          </View>
        </TouchableWithoutFeedback>

        <TouchableWithoutFeedback onPress={() => subjectInputRef.current?.focus()}>
          <View style={styles.contentRow}>
            <View style={styles.infoRow}>
              <Text style={styles.infoTitle}>Subject</Text>
              <TextInput
                ref={subjectInputRef}
                style={[styles.infoValue, { minHeight: 44, paddingVertical: 8 }]}
                placeholder="Subject"
                value={subject}
                onChangeText={setSubject}
              />
            </View>
          </View>
        </TouchableWithoutFeedback>

        <TextInput
          placeholder="Compose email"
          placeholderTextColor="#595959"
          style={styles.composeTextInput}
          multiline={true}
          textAlignVertical="top"
          value={body}
          onChangeText={setBody}
        />
      </View>

      {attachments.length > 0 && (
        <View style={{padding: 10, backgroundColor: '#f5f5f5', margin: 10, borderRadius: 5}}>
          <Text style={{fontWeight: 'bold', marginBottom: 5}}>Attachments:</Text>
          {attachments.map((file, index) => (
            <View key={index} style={{flexDirection: 'row', alignItems: 'center', marginVertical: 2}}>
              <MaterialIcons name="attach-file" size={16} color="#666" />
              <Text style={{marginLeft: 5, flex: 1}} numberOfLines={1}>
                {file.name} {/* Show the actual file name */}
              </Text>
              <Text style={{fontSize: 12, color: '#999', marginRight: 8}}>
                {file.size ? `${(file.size / 1024).toFixed(1)}KB` : ''}
              </Text>
              <TouchableOpacity onPress={() => {
                setAttachments(prev => prev.filter((_, i) => i !== index));
              }}>
                <MaterialIcons name="close" size={20} color="#666" />
              </TouchableOpacity>
            </View>
          ))}
    </View>
)}
  <Modal
    animationType="slide"
    transparent={true}
    visible={attachPickerVisible}
    onRequestClose={() => setAttachPickerVisible(false)}
  >
    <TouchableOpacity 
      style={modalStyles.modalWrapper}
      activeOpacity={1}
      onPress={() => setAttachPickerVisible(false)}
    >
      <View style={modalStyles.pickerBox}>
        <Text style={modalStyles.pickerTitle}>Add Attachment</Text>
        
        <TouchableOpacity 
          style={modalStyles.pickerOption}
          onPress={pickPhoto}
        >
          <MaterialIcons name="photo" size={24} color="#007aff" />
          <Text style={modalStyles.pickerOptionText}>Photos</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={modalStyles.pickerOption}
          onPress={pickFile}
        >
          <MaterialIcons name="insert-drive-file" size={24} color="#007aff" />
          <Text style={modalStyles.pickerOptionText}>Files</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[modalStyles.pickerOption, modalStyles.cancelOption]}
          onPress={() => setAttachPickerVisible(false)}
        >
          <Text style={modalStyles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  </Modal>

  <Modal
    animationType="fade"
    transparent={true}
    visible={modalVisible}
  >
    <View style={modalStyles.modalWrapper}>
      <View style={modalStyles.modalBox}>
        <Text>Email Sent</Text>
      </View>
    </View>
  </Modal>
    </SafeAreaView>
  );
}

const modalStyles = StyleSheet.create({
  modalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalBox: {
    width: 250,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
    alignSelf: 'center',
  },
  pickerBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    marginBottom: 10,
  },
  pickerOptionText: {
    fontSize: 16,
    marginLeft: 15,
    color: '#333',
  },
  cancelOption: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    marginTop: 10,
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

