import React, {useState, useContext} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import {createStackNavigator} from '@react-navigation/stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import Fontisto from 'react-native-vector-icons/Fontisto';
import shortid from 'shortid';
import {MailContainer, MailDetails, Meet, Compose} from '../screens';
import {combineData} from '../utils/DataHelper';
import {AuthContext} from '../context';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const {width} = Dimensions.get('window');

// Custom Side Menu Component
function CustomSideMenu({visible, onClose, navigation, currentRoute}) {
  const {state, dispatch} = useContext(AuthContext);
  const [data, setData] = useState({activeNavTab: currentRoute || 'Inbox'});
  const slideAnim = React.useRef(new Animated.Value(-width * 0.8)).current;

  const tabs = [
    'Inbox',
    'Unread',
    'Starred',
    'Snoozed',
    'Important',
    'Sent',
    'Scheduled',
    'Outbox',
    'Drafts',
    'All mail',
    'Spam',
    'Trash',
  ];

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -width * 0.8,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const getColor = title => {
    let color;
    if (title === data?.activeNavTab) {
      color = '#C8342F';
    } else {
      color = '#000';
    }
    return color;
  };

  const isActiveTab = title => {
    let value;
    if (title === data?.activeNavTab) {
      value = true;
    }
    return value;
  };

  const handleNavigation = route => {
    setData(combineData(data, {activeNavTab: route}));
    navigation.setParams({screenTitle: route});
    onClose();
  };

  const getMails = tab => {
    let mails,
      arr = ['Inbox', 'All mail'];
    if (arr.includes(tab)) {
      mails = state?.mails;
    } else {
      mails =
        state?.mails?.filter(mail => mail.status === tab?.toLowerCase()) || [];
    }
    return mails?.length;
  };

  const MenuItemIcon = ({tab}) => {
    let icon;
    if (tab === 'Inbox') {
      icon = <MaterialIcons name="inbox" size={24} color={getColor(tab)} />;
    } else if (tab === 'Unread') {
      icon = (
        <SimpleLineIcons name="envelope-open" size={20} color={getColor(tab)} />
      );
    } else if (tab === 'Starred') {
      icon = (
        <MaterialIcons name="star-outline" size={25} color={getColor(tab)} />
      );
    } else if (tab === 'Snoozed') {
      icon = <Fontisto name="clock" size={20} color={getColor(tab)} />;
    } else if (tab === 'Important') {
      icon = (
        <MaterialIcons
          name="label-important-outline"
          size={25}
          color={getColor(tab)}
        />
      );
    } else if (tab === 'Sent') {
      icon = <MaterialIcons name="send" size={23} color={getColor(tab)} />;
    } else if (tab === 'Scheduled') {
      icon = (
        <MaterialIcons name="schedule-send" size={23} color={getColor(tab)} />
      );
    } else if (tab === 'Outbox') {
      icon = (
        <MaterialCommunityIcons
          name="email-send-outline"
          size={22}
          color={getColor(tab)}
        />
      );
    } else if (tab === 'Drafts') {
      icon = (
        <MaterialCommunityIcons
          name="file-outline"
          size={23}
          color={getColor(tab)}
        />
      );
    } else if (tab === 'All mail') {
      icon = (
        <MaterialCommunityIcons
          name="email-multiple-outline"
          size={20}
          color={getColor(tab)}
        />
      );
    } else if (tab === 'Spam') {
      icon = (
        <MaterialIcons name="error-outline" size={24} color={getColor(tab)} />
      );
    } else if (tab === 'Trash') {
      icon = (
        <MaterialCommunityIcons
          name="trash-can-outline"
          size={25}
          color={getColor(tab)}
        />
      );
    }

    return icon;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackground} onPress={onClose} />
        <Animated.View
          style={[
            styles.sideMenuContainer,
            {transform: [{translateX: slideAnim}]},
          ]}>
          <ScrollView style={styles.menuContainer}>
            <View style={styles.menuTitleContainer}>
              <Text style={styles.menuTitleText}>Gmail</Text>
            </View>
            <View style={styles.menuItemsContainer}>
              {tabs?.map((tab, index) => (
                <View key={shortid.generate()}>
                  {index === 2 ? (
                    <Text style={styles.allLabelsText}>ALL LABELS</Text>
                  ) : null}
                  <TouchableOpacity
                    style={[
                      styles.menuItemWrapper,
                      isActiveTab(tab) && styles.activeMenuItemWrapper,
                    ]}
                    onPress={() => handleNavigation(tab)}>
                    <View style={styles.menuIcon}>
                      <MenuItemIcon tab={tab} />
                    </View>
                    <Text
                      style={[
                        styles.menuText,
                        isActiveTab(tab) && styles.activeMenuText,
                      ]}>
                      {tab}
                    </Text>
                    {getMails(tab) > 0 ? (
                      <View style={styles.menuCount}>
                        <Text style={[isActiveTab(tab) && styles.activeMenuText]}>
                          {getMails(tab)}
                        </Text>
                        <MaterialCommunityIcons
                          name="plus"
                          size={13}
                          color={getColor(tab)}
                        />
                      </View>
                    ) : null}
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const MainStack = () => {
  const [sideMenuVisible, setSideMenuVisible] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('Inbox');

  return (
    <>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={({route}) => ({
          headerShown: true,
          headerStyle: {backgroundColor: '#C8342F'},
          headerTintColor: '#fff',
          headerTitle: route.params?.screenTitle || 'Inbox',
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => setSideMenuVisible(true)}
              style={styles.menuButton}>
              <MaterialIcons name="menu" size={24} color="#fff" />
            </TouchableOpacity>
          ),
        })}>
        <Stack.Screen 
          name="Main" 
          initialParams={{screenTitle: 'Inbox'}}
          component={({navigation, route}) => {
            React.useEffect(() => {
              const title = route.params?.screenTitle || 'Inbox';
              setCurrentRoute(title);
            }, [route.params?.screenTitle]);

            return (
              <>
                <MailContainer
                  navigation={navigation}
                  route={route}
                  onOpenSideMenu={() => setSideMenuVisible(true)}
                  onRouteChange={setCurrentRoute}
                />
                <CustomSideMenu
                  visible={sideMenuVisible}
                  onClose={() => setSideMenuVisible(false)}
                  navigation={navigation}
                  currentRoute={currentRoute}
                />
              </>
            );
          }}
        />
      </Stack.Navigator>
    </>
  );
};
// Single Stack (for modals/details)
const SingleStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="MailDetails" component={MailDetails} />
      <Stack.Screen name="Meet" component={Meet} />
      <Stack.Screen name="Compose" component={Compose} />
    </Stack.Navigator>
  );
};

// Root App Stack
function AppStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="MainStack" component={MainStack} />
      <Stack.Screen name="SingleStack" component={SingleStack} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    flexDirection: 'row',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sideMenuContainer: {
    width: width * 0.8,
    backgroundColor: '#fff',
    height: '100%',
  },
  menuButton: {
    marginLeft: 15,
    padding: 5,
  },
  menuContainer: {
    flex: 1,
  },
  menuTitleContainer: {
    borderBottomColor: '#f4f4f4',
    borderBottomWidth: 1,
    paddingVertical: 20,
  },
  menuTitleText: {
    color: '#C8342F',
    fontSize: 20,
    marginLeft: 25,
  },
  menuItemsContainer: {
    paddingTop: 10,
    paddingRight: 7,
  },
  menuItemWrapper: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 25,
    paddingRight: 10,
    paddingVertical: 10,
    marginBottom: 3,
  },
  activeMenuItemWrapper: {
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: '#FCE8E7',
  },
  menuCount: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    marginRight: 20,
    width: 22,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    fontSize: 16,
    marginRight: 'auto',
  },
  activeMenuText: {
    color: '#C8342F',
  },
  allLabelsText: {
    marginTop: 20,
    marginLeft: 25,
    fontSize: 15,
    opacity: 0.6,
    marginBottom: 15,
  },
});

export default AppStack;