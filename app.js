// Global Application State
let currentUser = null;
let isAuthenticated = false;
let appData = {
  users: [
    {
      id: 1,
      username: "john_doe",
      email: "john@example.com",
      phone: "+1234567890",
      profilePicture: "https://via.placeholder.com/150",
      friends: [],
      points: 25,
      postsToday: 0,
      questionsToday: 0,
      subscription: "free",
      language: "en",
      verified: true,
      resetRequestsToday: 0,
      loginHistory: [
        {
          timestamp: "2024-01-15T10:30:00Z",
          browser: "Chrome",
          os: "Windows 10",
          ip: "192.168.1.1",
          device: "desktop"
        }
      ]
    },
    {
      id: 2,
      username: "jane_smith",
      email: "jane@example.com",
      phone: "+1234567891",
      profilePicture: "https://via.placeholder.com/150",
      friends: [1],
      points: 15,
      postsToday: 1,
      questionsToday: 0,
      subscription: "bronze",
      language: "en",
      verified: true,
      resetRequestsToday: 0,
      loginHistory: []
    }
  ],
  posts: [
    {
      id: 1,
      userId: 2,
      username: "jane_smith",
      content: "Welcome to Naru Social Connect! Excited to be here.",
      timestamp: "2024-01-15T11:00:00Z",
      likes: 3,
      likedBy: [1],
      comments: [
        {
          id: 1,
          userId: 1,
          username: "john_doe",
          content: "Great to have you here!",
          timestamp: "2024-01-15T11:15:00Z"
        }
      ],
      shares: 1
    }
  ],
  questions: [
    {
      id: 1,
      userId: 1,
      username: "john_doe",
      title: "How to implement authentication in Node.js?",
      content: "I'm looking for best practices for implementing user authentication in a Node.js application.",
      timestamp: "2024-01-15T09:30:00Z",
      upvotes: 5,
      downvotes: 0,
      upvotedBy: [2],
      answers: [
        {
          id: 1,
          userId: 2,
          username: "jane_smith",
          content: "I recommend using JSON Web Tokens (JWT) with bcrypt for password hashing. Here's a basic implementation...",
          timestamp: "2024-01-15T10:00:00Z",
          upvotes: 8,
          downvotes: 0,
          upvotedBy: [1]
        }
      ]
    }
  ]
};

// Device and Browser Detection
function detectDevice() {
  const userAgent = navigator.userAgent;
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const isChrome = /Chrome/i.test(userAgent) && !/Edge/i.test(userAgent);
  const isEdge = /Edge/i.test(userAgent);
  const isFirefox = /Firefox/i.test(userAgent);
  const isSafari = /Safari/i.test(userAgent) && !/Chrome/i.test(userAgent);
  
  let browser = 'Unknown';
  if (isChrome) browser = 'Chrome';
  else if (isEdge) browser = 'Microsoft Edge';
  else if (isFirefox) browser = 'Firefox';
  else if (isSafari) browser = 'Safari';
  
  let os = 'Unknown';
  if (userAgent.includes('Windows')) os = 'Windows';
  else if (userAgent.includes('Mac')) os = 'macOS';
  else if (userAgent.includes('Linux')) os = 'Linux';
  else if (userAgent.includes('Android')) os = 'Android';
  else if (userAgent.includes('iOS')) os = 'iOS';
  
  return {
    isMobile,
    browser,
    os,
    device: isMobile ? 'mobile' : 'desktop',
    ip: '192.168.1.' + Math.floor(Math.random() * 255) // Simulated IP
  };
}

// Time-based Access Control
function checkMobileAccess() {
  const now = new Date();
  const hour = now.getHours();
  const deviceInfo = detectDevice();
  
  if (deviceInfo.isMobile && (hour < 10 || hour >= 13)) {
    return false;
  }
  return true;
}

function checkPaymentTime() {
  const now = new Date();
  const hour = now.getHours();
  return hour >= 10 && hour < 11; // 10 AM to 11 AM IST
}

// Notification System
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <div style="font-weight: 500; margin-bottom: 4px;">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
    <div>${message}</div>
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutToRight 0.3s ease-out';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Authentication Functions
function showAuthModal(mode) {
  const modal = document.getElementById('authModal');
  const title = document.getElementById('authTitle');
  const submitBtn = document.getElementById('authSubmit');
  const confirmGroup = document.getElementById('confirmPasswordGroup');
  const phoneGroup = document.getElementById('phoneGroup');
  
  if (mode === 'register') {
    title.textContent = 'Create Account';
    submitBtn.textContent = 'Sign Up';
    confirmGroup.style.display = 'block';
    phoneGroup.style.display = 'block';
  } else {
    title.textContent = 'Login to Naru Social Connect';
    submitBtn.textContent = 'Login';
    confirmGroup.style.display = 'none';
    phoneGroup.style.display = 'none';
  }
  
  modal.classList.remove('hidden');
  modal.dataset.mode = mode;
}

function toggleAuthMode() {
  const modal = document.getElementById('authModal');
  const currentMode = modal.dataset.mode;
  const newMode = currentMode === 'login' ? 'register' : 'login';
  closeModal('authModal');
  showAuthModal(newMode);
}

function handleAuth(event) {
  event.preventDefault();
  
  const modal = document.getElementById('authModal');
  const mode = modal.dataset.mode;
  const input = document.getElementById('authInput').value;
  const password = document.getElementById('authPassword').value;
  
  if (mode === 'register') {
    const confirmPassword = document.getElementById('confirmPassword').value;
    const phone = document.getElementById('authPhone').value;
    
    if (password !== confirmPassword) {
      showNotification('Passwords do not match!', 'error');
      return;
    }
    
    // Register new user
    const newUser = {
      id: appData.users.length + 1,
      username: input,
      email: input.includes('@') ? input : `${input}@example.com`,
      phone: phone || '+1234567890',
      profilePicture: "https://via.placeholder.com/150",
      friends: [],
      points: 0,
      postsToday: 0,
      questionsToday: 0,
      subscription: "free",
      language: "en",
      verified: false,
      resetRequestsToday: 0,
      loginHistory: []
    };
    
    appData.users.push(newUser);
    showNotification('Account created successfully! Please verify your email.', 'success');
    showOTPModal('registration');
    return;
  }
  
  // Login existing user
  const user = appData.users.find(u => 
    u.username === input || u.email === input
  );
  
  if (!user) {
    showNotification('User not found!', 'error');
    return;
  }
  
  // Check device-specific authentication
  const deviceInfo = detectDevice();
  
  if (deviceInfo.browser === 'Chrome') {
    showOTPModal('login');
    currentUser = user;
    return;
  } else if (deviceInfo.browser === 'Microsoft Edge') {
    // Direct login for Microsoft Edge
    loginUser(user, deviceInfo);
    return;
  }
  
  // For other browsers, proceed with normal login
  loginUser(user, deviceInfo);
}

function loginUser(user, deviceInfo) {
  // Check mobile access time
  if (!checkMobileAccess()) {
    showNotification('Mobile access is only allowed between 10 AM and 1 PM!', 'error');
    return;
  }
  
  currentUser = user;
  isAuthenticated = true;
  
  // Add login history entry
  const loginEntry = {
    timestamp: new Date().toISOString(),
    browser: deviceInfo.browser,
    os: deviceInfo.os,
    ip: deviceInfo.ip,
    device: deviceInfo.device
  };
  
  user.loginHistory.unshift(loginEntry);
  
  closeModal('authModal');
  closeModal('otpModal');
  showApp();
  showNotification(`Welcome back, ${user.username}!`, 'success');
}

function showOTPModal(context) {
  const modal = document.getElementById('otpModal');
  modal.classList.remove('hidden');
  modal.dataset.context = context;
  
  // Simulate sending OTP
  const otpCode = Math.floor(100000 + Math.random() * 900000);
  modal.dataset.otp = otpCode;
  
  showNotification(`OTP sent: ${otpCode} (for demo purposes)`, 'info');
}

function verifyOTP(event) {
  event.preventDefault();
  
  const modal = document.getElementById('otpModal');
  const enteredOTP = document.getElementById('otpInput').value;
  const correctOTP = modal.dataset.otp;
  const context = modal.dataset.context;
  
  if (enteredOTP !== correctOTP) {
    showNotification('Invalid OTP!', 'error');
    return;
  }
  
  if (context === 'login' && currentUser) {
    const deviceInfo = detectDevice();
    loginUser(currentUser, deviceInfo);
  } else if (context === 'language') {
    // Complete language change
    const newLang = modal.dataset.newLang;
    currentUser.language = newLang;
    showNotification('Language changed successfully!', 'success');
    closeModal('otpModal');
    closeModal('languageModal');
  } else {
    showNotification('Verification successful!', 'success');
    closeModal('otpModal');
  }
}

// Forgot Password
function showForgotPassword() {
  closeModal('authModal');
  const modal = document.getElementById('forgotPasswordModal');
  modal.classList.remove('hidden');
}

function handleForgotPassword(event) {
  event.preventDefault();
  
  if (!currentUser || currentUser.resetRequestsToday >= 1) {
    showNotification('You can only request password reset once per day!', 'warning');
    return;
  }
  
  const input = document.getElementById('resetInput').value;
  const user = appData.users.find(u => u.email === input || u.phone === input);
  
  if (!user) {
    showNotification('User not found!', 'error');
    return;
  }
  
  user.resetRequestsToday = 1;
  showNotification('Password reset code sent!', 'success');
  document.getElementById('resetResult').innerHTML = `
    <div class="status status--success" style="margin-top: 16px;">
      Reset code: 123456 (for demo)
    </div>
  `;
}

function generateRandomPassword() {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const chars = lowercase + uppercase;
  
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  document.getElementById('resetResult').innerHTML = `
    <div class="status status--info" style="margin-top: 16px;">
      Generated password: <strong>${password}</strong>
    </div>
  `;
  
  showNotification('Random password generated!', 'success');
}

// App Navigation
function showApp() {
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  updateUserStats();
  loadFeed();
  loadQuestions();
}

function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll('.content-section').forEach(section => {
    section.classList.add('hidden');
  });
  
  // Show requested section
  document.getElementById(sectionName + 'Section').classList.remove('hidden');
  
  if (sectionName === 'feed') {
    loadFeed();
  } else if (sectionName === 'questions') {
    loadQuestions();
  } else if (sectionName === 'profile') {
    loadProfile();
  }
}

function updateUserStats() {
  if (!currentUser) return;
  
  document.getElementById('userPoints').textContent = currentUser.points;
  document.getElementById('friendCount').textContent = currentUser.friends.length;
  document.getElementById('postsToday').textContent = currentUser.postsToday;
  document.getElementById('userPlan').textContent = currentUser.subscription.charAt(0).toUpperCase() + currentUser.subscription.slice(1);
}

// Social Feed
function loadFeed() {
  const feedContainer = document.getElementById('postFeed');
  feedContainer.innerHTML = '';
  
  appData.posts.forEach(post => {
    const postElement = createPostElement(post);
    feedContainer.appendChild(postElement);
  });
  
  updatePostButtonState();
}

function createPostElement(post) {
  const postDiv = document.createElement('div');
  postDiv.className = 'post-card';
  
  const isLiked = post.likedBy && post.likedBy.includes(currentUser.id);
  
  postDiv.innerHTML = `
    <div class="post-header">
      <img src="${post.profilePicture || 'https://via.placeholder.com/40'}" alt="${post.username}" class="post-avatar">
      <div class="post-author">
        <h4>${post.username}</h4>
        <div class="post-time">${new Date(post.timestamp).toLocaleString()}</div>
      </div>
    </div>
    <div class="post-content">${post.content}</div>
    <div class="post-actions">
      <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
        ❤️ ${post.likes}
      </button>
      <button class="action-btn" onclick="toggleComments(${post.id})">
        💬 ${post.comments.length}
      </button>
      <button class="action-btn">
        🔄 ${post.shares}
      </button>
    </div>
    <div id="comments-${post.id}" class="comments-section hidden">
      ${post.comments.map(comment => `
        <div class="comment">
          <div class="comment-author">${comment.username}</div>
          <div class="comment-content">${comment.content}</div>
          <div class="comment-time">${new Date(comment.timestamp).toLocaleString()}</div>
        </div>
      `).join('')}
    </div>
  `;
  
  return postDiv;
}

function updatePostButtonState() {
  const createPostBtn = document.getElementById('createPostBtn');
  const canPost = canUserPost();
  
  createPostBtn.disabled = !canPost;
  if (!canPost) {
    if (currentUser.friends.length === 0) {
      createPostBtn.textContent = 'Add friends to post';
    } else {
      createPostBtn.textContent = 'Daily limit reached';
    }
  } else {
    createPostBtn.textContent = 'Create Post';
  }
}

function canUserPost() {
  if (!currentUser) return false;
  
  const friendCount = currentUser.friends.length;
  if (friendCount === 0) return false;
  
  if (friendCount >= 10) return true;
  
  return currentUser.postsToday < friendCount;
}

function openCreatePost() {
  if (!canUserPost()) {
    showNotification('You cannot post right now. Check posting restrictions.', 'warning');
    return;
  }
  
  document.getElementById('postModal').classList.remove('hidden');
}

function createPost(event) {
  event.preventDefault();
  
  const content = document.getElementById('postContent').value;
  if (!content.trim()) {
    showNotification('Post content cannot be empty!', 'error');
    return;
  }
  
  const newPost = {
    id: appData.posts.length + 1,
    userId: currentUser.id,
    username: currentUser.username,
    content: content,
    timestamp: new Date().toISOString(),
    likes: 0,
    likedBy: [],
    comments: [],
    shares: 0,
    profilePicture: currentUser.profilePicture
  };
  
  appData.posts.unshift(newPost);
  currentUser.postsToday++;
  
  closeModal('postModal');
  document.getElementById('postForm').reset();
  loadFeed();
  updateUserStats();
  
  showNotification('Post created successfully!', 'success');
}

function toggleLike(postId) {
  const post = appData.posts.find(p => p.id === postId);
  if (!post) return;
  
  if (!post.likedBy) post.likedBy = [];
  
  const userIndex = post.likedBy.indexOf(currentUser.id);
  if (userIndex === -1) {
    post.likedBy.push(currentUser.id);
    post.likes++;
  } else {
    post.likedBy.splice(userIndex, 1);
    post.likes--;
  }
  
  loadFeed();
}

function toggleComments(postId) {
  const commentsSection = document.getElementById(`comments-${postId}`);
  commentsSection.classList.toggle('hidden');
}

// Q&A System
function loadQuestions() {
  const questionContainer = document.getElementById('questionFeed');
  questionContainer.innerHTML = '';
  
  appData.questions.forEach(question => {
    const questionElement = createQuestionElement(question);
    questionContainer.appendChild(questionElement);
  });
  
  updateQuestionButtonState();
}

function createQuestionElement(question) {
  const questionDiv = document.createElement('div');
  questionDiv.className = 'question-card';
  
  questionDiv.innerHTML = `
    <div class="question-header">
      <img src="${question.profilePicture || 'https://via.placeholder.com/40'}" alt="${question.username}" class="question-avatar">
      <div class="question-author">
        <h4>${question.username}</h4>
        <div class="question-time">${new Date(question.timestamp).toLocaleString()}</div>
      </div>
    </div>
    <div class="question-title">${question.title}</div>
    <div class="question-content">${question.content}</div>
    <div class="question-actions">
      <button class="action-btn" onclick="voteQuestion(${question.id}, 'up')">
        ⬆️ ${question.upvotes}
      </button>
      <button class="action-btn" onclick="voteQuestion(${question.id}, 'down')">
        ⬇️ ${question.downvotes}
      </button>
      <button class="action-btn">
        💬 ${question.answers.length} Answers
      </button>
    </div>
    <div class="answers-section">
      ${question.answers.map(answer => `
        <div class="comment">
          <div class="comment-author">${answer.username}</div>
          <div class="comment-content">${answer.content}</div>
          <div class="comment-time">${new Date(answer.timestamp).toLocaleString()}</div>
          <div class="question-actions">
            <button class="action-btn" onclick="voteAnswer(${question.id}, ${answer.id}, 'up')">
              ⬆️ ${answer.upvotes}
            </button>
            <button class="action-btn" onclick="voteAnswer(${question.id}, ${answer.id}, 'down')">
              ⬇️ ${answer.downvotes}
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  
  return questionDiv;
}

function updateQuestionButtonState() {
  const createQuestionBtn = document.getElementById('createQuestionBtn');
  const canAsk = canUserAskQuestion();
  
  createQuestionBtn.disabled = !canAsk;
  if (!canAsk) {
    createQuestionBtn.textContent = 'Daily limit reached';
  } else {
    createQuestionBtn.textContent = 'Ask Question';
  }
}

function canUserAskQuestion() {
  if (!currentUser) return false;
  
  const limits = {
    'free': 1,
    'bronze': 5,
    'silver': 10,
    'gold': -1 // unlimited
  };
  
  const limit = limits[currentUser.subscription];
  return limit === -1 || currentUser.questionsToday < limit;
}

function openCreateQuestion() {
  if (!canUserAskQuestion()) {
    showNotification('You have reached your daily question limit. Upgrade your plan!', 'warning');
    return;
  }
  
  document.getElementById('questionModal').classList.remove('hidden');
}

function createQuestion(event) {
  event.preventDefault();
  
  const title = document.getElementById('questionTitle').value;
  const content = document.getElementById('questionContent').value;
  
  if (!title.trim() || !content.trim()) {
    showNotification('Please fill in both title and content!', 'error');
    return;
  }
  
  const newQuestion = {
    id: appData.questions.length + 1,
    userId: currentUser.id,
    username: currentUser.username,
    title: title,
    content: content,
    timestamp: new Date().toISOString(),
    upvotes: 0,
    downvotes: 0,
    upvotedBy: [],
    answers: [],
    profilePicture: currentUser.profilePicture
  };
  
  appData.questions.unshift(newQuestion);
  currentUser.questionsToday++;
  
  closeModal('questionModal');
  document.getElementById('questionForm').reset();
  loadQuestions();
  updateUserStats();
  
  showNotification('Question posted successfully!', 'success');
}

function voteQuestion(questionId, type) {
  const question = appData.questions.find(q => q.id === questionId);
  if (!question) return;
  
  if (type === 'up') {
    question.upvotes++;
    // Award points to question author
    const author = appData.users.find(u => u.id === question.userId);
    if (author) {
      author.points += 1;
    }
  } else {
    question.downvotes++;
    // Deduct points from question author
    const author = appData.users.find(u => u.id === question.userId);
    if (author && author.points > 0) {
      author.points -= 1;
    }
  }
  
  loadQuestions();
  updateUserStats();
}

function voteAnswer(questionId, answerId, type) {
  const question = appData.questions.find(q => q.id === questionId);
  if (!question) return;
  
  const answer = question.answers.find(a => a.id === answerId);
  if (!answer) return;
  
  if (type === 'up') {
    answer.upvotes++;
    const author = appData.users.find(u => u.id === answer.userId);
    if (author) {
      author.points += 1;
      // Bonus points for high-quality answers
      if (answer.upvotes >= 5) {
        author.points += 5;
      }
    }
  } else {
    answer.downvotes++;
    const author = appData.users.find(u => u.id === answer.userId);
    if (author && author.points > 0) {
      author.points -= 1;
    }
  }
  
  loadQuestions();
  updateUserStats();
}

// Subscription System
function subscribeToPlan(planName, price) {
  if (!checkPaymentTime()) {
    showNotification('Payments are only allowed between 10 AM and 11 AM IST!', 'error');
    return;
  }
  
  // Simulate payment process
  const confirmed = confirm(`Subscribe to ${planName.toUpperCase()} plan for ₹${price}/month?`);
  
  if (confirmed) {
    currentUser.subscription = planName;
    showNotification(`Successfully subscribed to ${planName.toUpperCase()} plan!`, 'success');
    
    // Simulate email invoice
    setTimeout(() => {
      showNotification('Invoice sent to your email!', 'info');
    }, 2000);
    
    updateUserStats();
    updateQuestionButtonState();
  }
}

// Profile Management
function loadProfile() {
  document.getElementById('profileUsername').textContent = currentUser.username;
  document.getElementById('profileEmail').textContent = currentUser.email;
  document.getElementById('profilePicture').src = currentUser.profilePicture;
  document.getElementById('profilePoints').textContent = currentUser.points;
  document.getElementById('profileFriends').textContent = currentUser.friends.length;
  
  // Load recent activity
  const recentActivity = document.getElementById('recentActivity');
  recentActivity.innerHTML = `
    <div class="comment">
      <div class="comment-content">Posted ${currentUser.postsToday} times today</div>
    </div>
    <div class="comment">
      <div class="comment-content">Asked ${currentUser.questionsToday} questions today</div>
    </div>
    <div class="comment">
      <div class="comment-content">Current subscription: ${currentUser.subscription.toUpperCase()}</div>
    </div>
  `;
}

// Point Transfer System
function showTransferModal() {
  if (currentUser.points < 10) {
    showNotification('You need at least 10 points to transfer!', 'warning');
    return;
  }
  
  document.getElementById('currentPoints').textContent = currentUser.points;
  document.getElementById('transferModal').classList.remove('hidden');
}

function transferPoints(event) {
  event.preventDefault();
  
  const searchTerm = document.getElementById('transferSearch').value;
  const amount = parseInt(document.getElementById('transferAmount').value);
  
  if (amount < 1) {
    showNotification('Amount must be at least 1 point!', 'error');
    return;
  }
  
  if (amount > currentUser.points) {
    showNotification('Insufficient points!', 'error');
    return;
  }
  
  if (currentUser.points < 10) {
    showNotification('You need at least 10 points to transfer!', 'warning');
    return;
  }
  
  const targetUser = appData.users.find(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) && u.id !== currentUser.id
  );
  
  if (!targetUser) {
    showNotification('User not found!', 'error');
    return;
  }
  
  currentUser.points -= amount;
  targetUser.points += amount;
  
  closeModal('transferModal');
  document.getElementById('transferForm').reset();
  updateUserStats();
  
  showNotification(`Successfully transferred ${amount} points to ${targetUser.username}!`, 'success');
}

// Language Settings
function showLanguageSettings() {
  document.getElementById('languageModal').classList.remove('hidden');
  
  // Highlight current language
  document.querySelectorAll('.language-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.lang === currentUser.language) {
      btn.classList.add('active');
    }
  });
}

function changeLanguage(event) {
  const langCode = event.target.dataset.lang;
  if (!langCode || langCode === currentUser.language) return;
  
  const languages = {
    'en': { name: 'English', otpMethod: 'none' },
    'es': { name: 'Spanish', otpMethod: 'mobile' },
    'hi': { name: 'Hindi', otpMethod: 'mobile' },
    'pt': { name: 'Portuguese', otpMethod: 'mobile' },
    'zh': { name: 'Chinese', otpMethod: 'mobile' },
    'fr': { name: 'French', otpMethod: 'email' }
  };
  
  const language = languages[langCode];
  
  if (language.otpMethod === 'none') {
    currentUser.language = langCode;
    showNotification(`Language changed to ${language.name}!`, 'success');
    closeModal('languageModal');
  } else {
    // Require OTP verification
    const otpModal = document.getElementById('otpModal');
    otpModal.dataset.newLang = langCode;
    showOTPModal('language');
    
    const method = language.otpMethod === 'email' ? 'email' : 'mobile number';
    showNotification(`OTP sent to your ${method} for ${language.name} verification!`, 'info');
  }
}

// Login History
function showLoginHistory() {
  const modal = document.getElementById('loginHistoryModal');
  const historyList = document.getElementById('loginHistoryList');
  
  historyList.innerHTML = currentUser.loginHistory.map(entry => `
    <div class="login-entry">
      <h4>${new Date(entry.timestamp).toLocaleString()}</h4>
      <div class="login-details">
        <div class="login-detail">
          <strong>Browser:</strong> ${entry.browser}
        </div>
        <div class="login-detail">
          <strong>OS:</strong> ${entry.os}
        </div>
        <div class="login-detail">
          <strong>Device:</strong> ${entry.device}
        </div>
        <div class="login-detail">
          <strong>IP:</strong> ${entry.ip}
        </div>
      </div>
    </div>
  `).join('') || '<div class="login-entry"><p>No login history available.</p></div>';
  
  modal.classList.remove('hidden');
}

// Utility Functions
function closeModal(modalId) {
  document.getElementById(modalId).classList.add('hidden');
}

function logout() {
  currentUser = null;
  isAuthenticated = false;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('welcomeScreen').classList.remove('hidden');
  showNotification('Logged out successfully!', 'success');
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
  // Check mobile access on load
  if (!checkMobileAccess()) {
    document.body.innerHTML = `
      <div class="access-restricted">
        <h2>Access Restricted</h2>
        <p>Mobile access is only available between 10 AM and 1 PM.</p>
        <p>Please visit us during allowed hours or use a desktop device.</p>
      </div>
    `;
    return;
  }
  
  // Form event listeners
  document.getElementById('authForm').addEventListener('submit', handleAuth);
  document.getElementById('forgotPasswordForm').addEventListener('submit', handleForgotPassword);
  document.getElementById('otpForm').addEventListener('submit', verifyOTP);
  document.getElementById('postForm').addEventListener('submit', createPost);
  document.getElementById('questionForm').addEventListener('submit', createQuestion);
  document.getElementById('transferForm').addEventListener('submit', transferPoints);
  
  // Language selection
  document.querySelectorAll('.language-btn').forEach(btn => {
    btn.addEventListener('click', changeLanguage);
  });
  
  // Close modals when clicking outside
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  });
});

// Add CSS animation for slide out
const style = document.createElement('style');
style.textContent = `
  @keyframes slideOutToRight {
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);