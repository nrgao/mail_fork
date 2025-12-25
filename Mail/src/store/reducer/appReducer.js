export const appReducer = (state, action) => {
  switch (action.type) {
    case 'LOAD_INITIAL_STATE': {
      return { ...state, ...action.payload };
    }

    case 'toggleActiveTab': {
      const activeTab = action.payload.activeTab;
      return {
        ...state,
        activeTab,
      };
    }

    case 'MARK_EMAIL_READ': {
      return {
        ...state,
        mails: state.mails.map(email =>
          email.headers.subject === action.payload.headers.subject &&
          email.headers.date === action.payload.headers.date
            ? { ...email, status: 'read' }
            : email
        ),
      };
    }

    case 'ADD_SENT_EMAIL': {
      console.log('ADD_SENT_EMAIL reducer called with:', action.payload);
      const newState = {
        ...state,
        sentEmails: [action.payload, ...(state.sentEmails || [])],
      };
      console.log('New state sentEmails:', newState.sentEmails);
      return newState;
    }

    default:
      return state;
  }
};

