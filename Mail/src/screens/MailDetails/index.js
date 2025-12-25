import React, { useState } from 'react';
import {SafeAreaView, View, Text, TouchableOpacity, Image, Modal, StyleSheet} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';
import WebView from 'react-native-webview';
import styles from './mailDetailsStyle';
import {useContext, useEffect} from 'react'; // Add useContext and useEffect
import {AuthContext} from '../../context'; // Add this import
import RNFS from 'react-native-fs';

export function MailDetails({route, navigation}) {
  const {mail, screenTitle} = route?.params;
  const {dispatch} = useContext(AuthContext); // Add this line
  const [downloadModalVisible, setDownloadModalVisible] = useState(false);
  const [downloadedFileName, setDownloadedFileName] = useState('');
  const [detailsExpanded, setDetailsExpanded] = useState(false);



  // Add this useEffect
  useEffect(() => {
    if (mail && mail.status === 'unread') {
      dispatch({
        type: 'MARK_EMAIL_READ',
        payload: mail
      });
    }
  }, [mail, dispatch]);

   const generateColor = () => {
    // Generate a random color for the sender initial circle
    const colors = ['FF6B6B', '4ECDC4', '45B7D1', '96CEB4', 'FFEAA7', 'DDA0DD', 'FFB347'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  console.log('Attachments:', mail.attachments);
  console.log('hi');
  const senderInitial = () => {
    // Get the first letter of the sender's name/email
    const from = mail?.headers?.from || '';
    return from.charAt(0).toUpperCase() || '?';
  };
  
  const handleBackButton = () => {
    navigation?.goBack();
  };

  const imageUri = () => {
    return mail?.headers?.senderLogo;
  };
  const handleAttachmentTap = async (filename) => {
  try {
    const sourcePath = `/sdcard/Android/data/com.gmailclone/files/attachments/${filename}`;
    let destPath = `/sdcard/Download/${filename}`;
    
    // Check if file exists and create unique name if needed
    if (await RNFS.exists(destPath)) {
      const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
      const ext = filename.includes('.') ? filename.substring(filename.lastIndexOf('.')) : '';
      let counter = 1;
      
      while (await RNFS.exists(destPath)) {
        destPath = `/sdcard/Download/${nameWithoutExt} (${counter})${ext}`;
        counter++;
      }
    }
    
    await RNFS.copyFile(sourcePath, destPath);

    setDownloadedFileName(destPath.split('/').pop());
    setDownloadModalVisible(true);

    // Auto close after a short delay
    setTimeout(() => {
      setDownloadModalVisible(false);
    }, 2000);
  } catch (error) {
    console.error('Error saving attachment:', error);
    setDownloadedFileName('Failed');
    setDownloadModalVisible(true);
    setTimeout(() => {
      setDownloadModalVisible(false);
    }, 2000);
  }
};


  const Header = () => {
    return (
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => handleBackButton()}>
          <MaterialIcons name="arrow-back" size={25} color="#323232" />
        </TouchableOpacity>
        <View style={styles.headerRightContainer}>
          <MaterialCommunityIcons
            name="archive-arrow-down-outline"
            size={25}
            color="#323232"
          />
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={25}
            style={styles.rightIcon}
            color="#323232"
          />
          <FontAwesome
            name="envelope-o"
            size={22}
            style={styles.rightIcon}
            color="#323232"
          />
          <MaterialIcons
            name="more-vert"
            size={25}
            style={styles.rightIcon}
            color="#323232"
          />
        </View>
      </View>
    );
  };

  console.log('Mail body:', mail?.body);

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={styles.bodyWrapper}>
        <View style={styles.mailSubjectSection}>
          <View style={styles.mailSubjectRow}>
            <Text style={styles.mailSubjectText}>{mail?.headers?.subject}</Text>
            <Text style={styles.mailTag}>{screenTitle}</Text>
          </View>
          <MaterialIcons
            name="star-outline"
            size={27}
            color="#808080"
            style={styles.menuIcon}
          />
        </View>
        <View style={styles.mailInfoSection}>
          <View style={styles.mailInfoLeftContainer}>
            {imageUri() ? (
              <Image
                style={styles.senderLogo}
                source={{
                  uri: imageUri(),
                }}
              />
            ) : (
              <View
                style={[
                  styles.senderInitialWrapper,
                  {
                    backgroundColor: `#${generateColor()}`,
                  },
                ]}>
                <Text style={styles.senderInitialText}>{senderInitial()}</Text>
              </View>
            )}
            <View style={styles.fromRow}>
              <Text numberOfLines={1} ellipsizeMode="tail" style={styles.fromText}>
                {mail?.headers?.from}
              </Text>
              <TouchableOpacity
                onPress={() => setDetailsExpanded(!detailsExpanded)}
                style={styles.toRow}
              >
                <Text style={styles.toText}>to me</Text>
                <MaterialIcons
                  name={detailsExpanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                  size={25}
                  color="#323232"
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.dateText}>{mail?.headers?.date}</Text>
          </View>

          <View style={styles.rightMailInfo}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Compose', {
                  subject: `RE: ${mail?.headers?.subject || ''}`,
                  to: mail?.headers?.sender, // optional: autofill "to"
                })
              }
            >
              <AntDesign name="back" size={25} color="#323232" />
            </TouchableOpacity>

            <MaterialIcons
              name="more-vert"
              size={25}
              style={styles.rightIcon}
              color="#323232"
            />
          </View>
        </View>

        {detailsExpanded && (
          <View style={styles.expandedDetailsContainer}>
            <Text style={styles.expandedDetailText}>
              <Text style={{ fontWeight: "bold" }}>From: </Text>
              {mail?.headers?.from}
            </Text>

            <Text style={styles.expandedDetailText}>
              <Text style={{ fontWeight: "bold" }}>Sender email: </Text>
              {mail?.headers?.sender || mail?.headers?.from}
            </Text>

            <Text style={styles.expandedDetailText}>
              <Text style={{ fontWeight: "bold" }}>To: </Text>
              me
            </Text>
          </View>
        )}
        <View style={{ width: '100%', padding: 15 }}>
          <Text style={{ fontSize: 16, lineHeight: 24 }}>
            {mail?.body || 'No content'}
          </Text>
        </View>

        {mail.attachments && mail.attachments.length > 0 && (
        <View style={{ padding: 10, backgroundColor: '#f5f5f5', marginTop: 10, borderRadius: 5 }}>
          <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Attachments:</Text>
          {mail.attachments.map((filename, index) => (
          <View
            key={index}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginVertical: 4,
              justifyContent: 'space-between',
              backgroundColor: '#fff',
              padding: 8,
              borderRadius: 8,
              shadowColor: '#000',
              shadowOpacity: 0.1,
              shadowOffset: { width: 0, height: 1 },
              shadowRadius: 2,
              elevation: 2,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <MaterialIcons name="attach-file" size={18} color="#666" />
              <Text style={{ marginLeft: 5, flexShrink: 1 }}>{filename}</Text>
            </View>

            <TouchableOpacity onPress={() => handleAttachmentTap(filename)}>
              <MaterialCommunityIcons name="download" size={22} color="#007aff" />
            </TouchableOpacity>
          </View>
        ))}

        </View>
      )}
      </View>

    <Modal
      animationType="fade"
      transparent={true}
      visible={downloadModalVisible}
    >
      <View style={modalStyles.modalWrapper}>
        <View style={modalStyles.modalBox}>
          <MaterialCommunityIcons
            name={downloadedFileName === 'Failed' ? 'alert-circle' : 'check-circle'}
            size={40}
            color={downloadedFileName === 'Failed' ? 'red' : 'green'}
            style={{ marginBottom: 10 }}
          />
          <Text style={{ fontSize: 16, textAlign: 'center' }}>
            {downloadedFileName === 'Failed'
              ? 'Failed to save attachment'
              : `Saved ${downloadedFileName} to Downloads`}
          </Text>
        </View>
      </View>
    </Modal>

    </SafeAreaView>
  );
}

const modalStyles = StyleSheet.create({
  modalWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalBox: {
    width: 250,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
  },
});
