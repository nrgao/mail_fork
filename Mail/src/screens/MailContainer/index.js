import React, {useContext, useState} from 'react';
import {
  SafeAreaView,
  Text,
  FlatList,
  View,
  TouchableOpacity,
} from 'react-native';
import shortid from 'shortid';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {Header, MailInfo, BottomTab, TransitionText} from '../../components';
import styles from './mailContainerStyle';
import {AuthContext} from '../../context';
import {navigateToNestedRoute} from '../../navigators/RootNavigation';
import {getScreenParent} from '../../utils/navigationHelper';
import {combineData} from '../../utils/DataHelper';
import Fuse from 'fuse.js';

export function MailContainer({navigation, route, onOpenSideMenu}) {
  const screenTitle = route.params?.screenTitle || "Inbox ";
  const {state, dispatch} = useContext(AuthContext);
  const [data, setData] = useState({contentOffsetY: '', isScrollingUp: false});
  const [searchQuery, setSearchQuery] = useState('');
  const handleDrawer = () => {
    onOpenSideMenu();
  };

  const handleNavigation = (screen, params) => {
    
    if (screen === 'MailDetails') {
      navigation.navigate('SingleStack', {
        screen: 'MailDetails',
        params: params
      });
    } else if (screen === 'Meet') {
      navigation.navigate('SingleStack', {
        screen: 'Meet',
        params: params
      });
    } else if (screen === 'Compose') {
      navigation.navigate('SingleStack', {
        screen: 'Compose',
        params: params,
      });
    }
  };

  const onScroll = ({contentOffset}) => {
    if (contentOffset.y > 5) {
      const existingContentOffsetY = data.contentOffsetY;
      const isScrollingUp = existingContentOffsetY > contentOffset.y;
      setData(
        combineData(data, {contentOffsetY: contentOffset.y, isScrollingUp}),
      );
    }
  };

  const getMails = () => {
    let mails;
  if (screenTitle === 'Sent') {
    mails = state?.sentEmails || [];
    console.log('Getting Sent emails from state:', mails);
  } else if (['Inbox', 'All mail'].includes(screenTitle)) {
    mails = state?.mails;
  } else {
    mails = state?.mails?.filter(
      mail => mail.status === screenTitle?.toLowerCase()
    ) || [];
  }

  if (searchQuery) {
  const query = searchQuery.toLowerCase().trim();

  if (query.startsWith("filename:")) {
    const filenameSearch = query.replace("filename:", "").trim();

    const fuse = new Fuse(mails, {
      keys: ['attachments'],   
      threshold: 0.35,
    });

    mails = fuse.search(filenameSearch).map(r => r.item);
  }
  else if (query.startsWith("from:")) {
    const fromSearch = query.replace("from:", "").trim();
    const fuse = new Fuse(mails, {
      keys: ['headers.from', 'headers.sender'],
      threshold: 0.35,
    });
    mails = fuse.search(fromSearch).map(r => r.item);
  } 
  else if (query.startsWith("subject:")) {
    const subjectSearch = query.replace("subject:", "").trim();
    const fuse = new Fuse(mails, {
      keys: ['headers.subject'],
      threshold: 0.35,
    });
    mails = fuse.search(subjectSearch).map(r => r.item);
  } 
  else {
    const fuse = new Fuse(mails, {
      keys: [
        'headers.from',
        'headers.subject',
        'body',
        'attachments',
        'headers.sender'
      ],
      threshold: 0.35,
    });

    mails = fuse.search(query).map(r => r.item);
  }
}

  return mails;
  };

  const renderMailInfo = ({item}) => {
    return (
      <MailInfo
        mail={item}
        key={shortid.generate()}
        navigateToRoute={screen =>
          handleNavigation(screen, {mail: item, screenTitle})
        }
      />
    );
  };

  const ComposeButton = () => {
    const {isScrollingUp} = data;
    return (
      <TouchableOpacity
        style={[
          styles.composeButton,
          isScrollingUp
            ? styles.composeButtonRound
            : styles.composeButtonCurved,
        ]}
        onPress={() => handleNavigation('Compose', {})}>
        <Feather
          name="edit-2"
          size={20}
          color="#D93025"
          style={styles.menuIcon}
        />
        {!isScrollingUp ? (
          // <TransitionText animationStyle="slideInRight">
          <Text style={styles.composeText}>Compose</Text>
        ) : // </TransitionText>
        null}
      </TouchableOpacity>
    );
  };

  const EmptyListComponent = () => {
    return (
      <View style={styles.emptyListContainer}>
        <MaterialCommunityIcons name="file" size={120} color="#f4a9a2" />
        <Text style={styles.emptyListText}>Nothing in {screenTitle}</Text>
      </View>
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Header toggleDrawer={() => handleDrawer()} setSearchQuery={setSearchQuery} />
        <Text style={styles.screenTitle}>{screenTitle}</Text>
        {getMails().length > 0 ? (
          <FlatList
            data={getMails()}
            keyExtractor={(item, index) => shortid.generate()}
            renderItem={renderMailInfo}
            horizontal={false}
            showsVerticalScrollIndicator={false}
            style={styles.flatList}
            onScroll={({nativeEvent}) => {
              onScroll(nativeEvent);
            }}
            scrollEventThrottle={400}
          />
        ) : (
          <EmptyListComponent />
        )}
      </View>
      <ComposeButton />
      <BottomTab navigateToRoute={screen => handleNavigation(screen)} />
    </SafeAreaView>
  );
}
