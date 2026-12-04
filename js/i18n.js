/* ==========================================================
   UI strings — Khmer (default) and English
   ========================================================== */
const I18N = {
  km: {
    appTitle: 'កម្មវិធីបង្រៀនវាយអក្សរខ្មែរ',
    schoolName: 'សាលាភាសាអាស៊ីអាគ្នេយ៍',
    schoolNameAlt: 'Southeast Asia Language School',
    welcome: 'សូមស្វាគមន៍', passedOf: 'មេរៀនបានជាប់',
    typingLang: 'ភាសាវាយ',
    loginWelcome: 'សូមស្វាគមន៍មកកាន់', loginTitle: 'ចូលប្រើប្រាស់', loginSub: 'សូមបញ្ចូលឈ្មោះអ្នកប្រើ និងពាក្យសម្ងាត់',
    username: 'ឈ្មោះអ្នកប្រើ', password: 'ពាក្យសម្ងាត់', remember: 'ចងចាំខ្ញុំនៅលើកុំព្យូទ័រនេះ', loginBtn: 'ចូល',
    loginMsg: 'សូមចូលគណនី ដើម្បីចាប់ផ្ដើមការហាត់នៅ', forgotPassword: 'ភ្លេចពាក្យសម្ងាត់?', allRights: 'រក្សាសិទ្ធិគ្រប់យ៉ាង។',
    forgotInfo: 'សូមទាក់ទងគ្រូ ឬអ្នកគ្រប់គ្រងសាលា ដើម្បីទទួលបានពាក្យសម្ងាត់។',
    loginWrong: 'ឈ្មោះអ្នកប្រើ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។ អាចសាកបាន {n} ដងទៀត។',
    loginEmpty: 'សូមបញ្ចូលឈ្មោះអ្នកប្រើ និងពាក្យសម្ងាត់។',
    loginLocked: 'ព្យាយាមខុសច្រើនដងពេក។ សូមរង់ចាំ {s} វិនាទី។',
    logout: 'ចាកចេញ', logoutConfirm: 'តើអ្នកពិតជាចង់ចាកចេញមែនទេ?',
    loginFeat1: 'ហាត់វាយអក្សរខ្មែរ និង English', loginFeat2: 'មេរៀនពីកម្រិតដំបូង ដល់កម្រិតខ្ពស់', loginFeat3: 'ការណែនាំម្រាមដៃ និងតាមដានវឌ្ឍនភាព',
    toggleLessons: 'បិទ/បើក បញ្ជីមេរៀន', textSmaller: 'បង្រួមអក្សរ', textLarger: 'ពង្រីកអក្សរ', hideLessons: 'លាក់បញ្ជីមេរៀន',
    developedBy: 'អភិវឌ្ឍដោយ', devRole: 'អ្នកអភិវឌ្ឍកម្មវិធី',
    aboutText: 'កម្មវិធីនេះត្រូវបានបង្កើតឡើង ដើម្បីជួយសិស្សរៀនវាយអក្សរខ្មែរ និងអង់គ្លេសឲ្យបានលឿន និងត្រឹមត្រូវ តាមរយៈមេរៀនជាកម្រិត និងការណែនាំម្រាមដៃ។',
    khmerWarn: 'ក្ដារចុចរបស់អ្នកកំពុងជាភាសាខ្មែរ។ ចុច Win + Space ដើម្បីប្ដូរទៅ English ឬបើកក្ដារចុចក្នុងកម្មវិធី។',
    fullscreen: 'ពេញអេក្រង់', exitFullscreen: 'ចេញពីពេញអេក្រង់',
    stopOnError: 'ឈប់នៅពេលវាយខុស',
    stopOnErrorHelp: 'បើក = មិនទៅមុខរហូតដល់វាយត្រូវ។ បិទ = តួខុសនៅជាពណ៌ក្រហម ត្រូវចុច Backspace លុប ហើយវាយម្ដងទៀត',
    fixError: 'មានតួអក្សរខុស!', pressBackspace: 'ចុច Backspace ដើម្បីលុបតួខុស ហើយវាយម្ដងទៀត',
    practice: 'ហាត់វាយ', progress: 'វឌ្ឍនភាព', lessons: 'មេរៀន',
    studentPh: 'ឈ្មោះសិស្ស', guest: 'ភ្ញៀវ',
    settings: 'ការកំណត់', builtin: 'ក្ដារចុចក្នុងកម្មវិធី',
    builtinHelp: 'វាយបានត្រឹមត្រូវ ទោះកុំព្យូទ័រកំណត់ក្ដារចុចជាភាសាណាក៏ដោយ',
    sound: 'សំឡេង', showKeyboard: 'បង្ហាញក្ដារចុច', showHands: 'បង្ហាញដៃណែនាំ',
    repeat: 'វាយម្ដងទៀតរហូតដល់អស់ម៉ោង', help: 'ជំនួយ',
    duration: 'រយៈពេល', minute: 'នាទី', custom: 'កំណត់ខ្លួនឯង',
    start: 'ចាប់ផ្ដើម', pause: 'ផ្អាក', resume: 'បន្ត', restart: 'ចាប់ផ្ដើមឡើងវិញ',
    speed: 'ល្បឿន', wpm: 'ពាក្យ/នាទី', cpm: 'តួ/នាទី', accuracy: 'ភាពត្រឹមត្រូវ',
    correct: 'តួអក្សរត្រូវ', incorrect: 'តួអក្សរខុស', total: 'តួអក្សរសរុប', remaining: 'ពេលនៅសល់',
    keystrokes: 'ចុចសរុប', ofLesson: 'មេរៀនមាន', chars: 'តួ',
    lessonText: 'អត្ថបទមេរៀន', typingArea: 'កន្លែងវាយអក្សរ',
    typeHere: 'ចុចទីនេះ ហើយចាប់ផ្ដើមវាយ...', startTyping: 'ចាប់ផ្ដើមវាយ...',
    paused: 'បានផ្អាក', pausedHint: 'ចុច «បន្ត» ឬ Esc ដើម្បីបន្តការហាត់',
    nextKey: 'គ្រាប់ចុចបន្ទាប់', leftHand: 'ដៃឆ្វេង', rightHand: 'ដៃស្ដាំ', space: 'ដកឃ្លា',
    holdShift: 'សង្កត់ Shift ដោយ', holdAltGr: 'សង្កត់ AltGr ដោយ', press: 'ចុចដោយ',
    latinWarn: 'ក្ដារចុចរបស់អ្នកមិនមែនជាភាសាខ្មែរទេ។ ចុច Win + Space ដើម្បីប្ដូរ ឬបើកក្ដារចុចខ្មែរក្នុងកម្មវិធី។',
    enableBuiltin: 'បើកក្ដារចុចក្នុងកម្មវិធី',
    lessonComplete: 'បញ្ចប់មេរៀនដោយជោគជ័យ!', timeUp: 'អស់ម៉ោងហើយ!',
    retry: 'ហាត់ម្ដងទៀត', nextLesson: 'មេរៀនបន្ទាប់', close: 'បិទ',
    completionTime: 'រយៈពេលប្រើ', mistakes: 'កំហុស', progressPct: 'វាយបាន',
    performanceChart: 'ល្បឿន និងកំហុសតាមពេលវេលា', mostMissed: 'តួអក្សរដែលខុសច្រើន',
    noMistakes: 'គ្មានកំហុសទេ! ល្អណាស់', seconds: 'វិនាទី', errors: 'កំហុស',
    msg3: 'អស្ចារ្យណាស់! អ្នកវាយបានត្រឹមត្រូវខ្លាំង។',
    msg2: 'ល្អណាស់! បន្តហាត់ ដើម្បីវាយកាន់តែលឿន។',
    msg1: 'ល្អ! ព្យាយាមវាយឲ្យត្រឹមត្រូវជាងនេះបន្តិចទៀត។',
    msg0: 'កុំបោះបង់! ហាត់ម្ដងទៀតដោយយឺតៗ និងប្រុងប្រយ័ត្ន។',
    progressTitle: 'វឌ្ឍនភាពសិស្ស', allStudents: 'សិស្សទាំងអស់',
    exportCsv: 'នាំចេញ CSV', clearHistory: 'លុបប្រវត្តិ',
    confirmClear: 'តើអ្នកពិតជាចង់លុបប្រវត្តិហាត់ដែលកំពុងបង្ហាញមែនទេ?',
    sessions: 'ចំនួនលើកហាត់', bestSpeed: 'ល្បឿនល្អបំផុត', avgAccuracy: 'ភាពត្រឹមត្រូវមធ្យម',
    totalTime: 'ពេលហាត់សរុប', lessonsDone: 'មេរៀនបានជាប់',
    progressChart: 'ការរីកចម្រើនតាមលើកហាត់', levelProgress: 'វឌ្ឍនភាពតាមកម្រិត',
    history: 'ប្រវត្តិហាត់', date: 'កាលបរិច្ឆេទ', student: 'សិស្ស', lesson: 'មេរៀន', level: 'កម្រិត',
    time: 'ពេល', stars: 'ផ្កាយ',
    noHistory: 'មិនទាន់មានប្រវត្តិហាត់នៅឡើយទេ។ សូមជ្រើសមេរៀនមួយ ហើយចាប់ផ្ដើមហាត់!',
    done: 'បានបញ្ចប់មេរៀន!', fingerGuide: 'ពណ៌ម្រាមដៃ', thumbs: 'មេដៃ',
    notOnLayout: 'តួអក្សរនេះមិនមាននៅលើក្ដារចុចស្ដង់ដារ',
    helpTitle: 'របៀបប្រើប្រាស់',
    helpBody: `
      <h6><i class="fa-solid fa-1 me-2"></i>ជ្រើសមេរៀន និងរយៈពេល</h6>
      <p>ជ្រើសមេរៀនពីបញ្ជីខាងឆ្វេង (កម្រិតដំបូង → មធ្យម → ខ្ពស់) ហើយជ្រើសរយៈពេល ១, ៣, ៥, ១០, ១៥ នាទី ឬកំណត់ខ្លួនឯង។</p>
      <h6><i class="fa-solid fa-2 me-2"></i>ប្ដូរក្ដារចុចទៅជាភាសាខ្មែរ</h6>
      <p>នៅលើ Windows៖ <b>Settings → Time &amp; language → Language</b> → បន្ថែម <b>ខ្មែរ</b> រួចចុច <kbd>Win</kbd> + <kbd>Space</kbd> ដើម្បីប្ដូរ។ ប្រសិនបើមិនអាចដំឡើងបាន សូមបើក <b>ក្ដារចុចខ្មែរក្នុងកម្មវិធី</b> នៅក្នុងការកំណត់ <i class="fa-solid fa-gear"></i>។</p>
      <h6><i class="fa-solid fa-3 me-2"></i>វាយតាមការណែនាំ</h6>
      <p>តួអក្សរដែលត្រូវវាយមានផ្ទៃពណ៌លឿង។ គ្រាប់ចុច និងម្រាមដៃដែលត្រូវប្រើនឹងភ្លឺលើក្ដារចុច និងរូបដៃ។ តួអក្សរត្រូវ = <span class="text-success fw-bold">ពណ៌បៃតង</span> តួអក្សរខុស = <span class="text-danger fw-bold">ពណ៌ក្រហម</span>។ ពេលវាយខុស ចុច <kbd>Backspace</kbd> ដើម្បីលុប ហើយវាយម្ដងទៀត។</p>
      <h6><i class="fa-solid fa-4 me-2"></i>ការគណនា</h6>
      <p><b>តួ/នាទី</b> = ចំនួនតួអក្សរត្រូវក្នុងមួយនាទី។ <b>ពាក្យ/នាទី</b> = តួ/នាទី ÷ ៥ (ស្ដង់ដារអន្តរជាតិ)។ <b>ភាពត្រឹមត្រូវ</b> = តួត្រូវ ÷ ចុចសរុប។</p>
      <h6><i class="fa-solid fa-keyboard me-2"></i>គ្រាប់ចុចខ្លី</h6>
      <p><kbd>Esc</kbd> ផ្អាក/បន្ត · Space នៅលើក្ដារចុចខ្មែរ Windows បញ្ចេញ «ដកឃ្លាមើលមិនឃើញ» ដែលកម្មវិធីទទួលស្គាល់ថាត្រឹមត្រូវ។</p>`
  },
  en: {
    appTitle: 'Khmer Typing Tutor',
    schoolName: 'Southeast Asia Language School',
    schoolNameAlt: 'សាលាភាសាអាស៊ីអាគ្នេយ៍',
    welcome: 'Welcome', passedOf: 'lessons passed',
    typingLang: 'Typing',
    loginWelcome: 'Welcome to', loginTitle: 'Sign in', loginSub: 'Enter your username and password',
    username: 'Username', password: 'Password', remember: 'Remember me on this computer', loginBtn: 'Sign In',
    loginMsg: 'Sign in to start your session at', forgotPassword: 'Forgot password?', allRights: 'All rights reserved.',
    forgotInfo: 'Please contact your teacher or the school administrator to get the password.',
    loginWrong: 'Incorrect username or password. {n} tries left.',
    loginEmpty: 'Please enter your username and password.',
    loginLocked: 'Too many failed attempts. Please wait {s} seconds.',
    logout: 'Sign out', logoutConfirm: 'Do you really want to sign out?',
    loginFeat1: 'Practise Khmer and English typing', loginFeat2: 'Lessons from beginner to advanced', loginFeat3: 'Finger guidance and progress tracking',
    toggleLessons: 'Show / hide lessons', textSmaller: 'Smaller text', textLarger: 'Larger text', hideLessons: 'Hide lessons',
    developedBy: 'Developed by', devRole: 'Application developer',
    aboutText: 'This app was built to help students learn to type Khmer and English quickly and accurately, with step-by-step lessons and finger guidance.',
    khmerWarn: 'Your keyboard is set to Khmer. Press Win + Space to switch to English, or enable the built-in keyboard.',
    fullscreen: 'Full screen', exitFullscreen: 'Exit full screen',
    stopOnError: 'Stop on error',
    stopOnErrorHelp: 'On = cannot move on until the right key is typed. Off = wrong characters stay red; press Backspace to delete and retype',
    fixError: 'Wrong character!', pressBackspace: 'Press Backspace to delete the mistake, then type it again',
    practice: 'Practice', progress: 'Progress', lessons: 'Lessons',
    studentPh: 'Student name', guest: 'Guest',
    settings: 'Settings', builtin: 'Built-in keyboard',
    builtinHelp: 'Types the right characters whatever keyboard language the computer is set to',
    sound: 'Sound', showKeyboard: 'Show keyboard', showHands: 'Show hand guide',
    repeat: 'Repeat text until time is up', help: 'Help',
    duration: 'Duration', minute: 'min', custom: 'Custom',
    start: 'Start', pause: 'Pause', resume: 'Resume', restart: 'Restart',
    speed: 'Speed', wpm: 'WPM', cpm: 'CPM', accuracy: 'Accuracy',
    correct: 'Correct', incorrect: 'Incorrect', total: 'Total characters', remaining: 'Time left',
    keystrokes: 'keystrokes', ofLesson: 'Lesson has', chars: 'chars',
    lessonText: 'Lesson text', typingArea: 'Typing area',
    typeHere: 'Click here and start typing...', startTyping: 'Start typing...',
    paused: 'Paused', pausedHint: 'Press “Resume” or Esc to continue',
    nextKey: 'Next key', leftHand: 'Left hand', rightHand: 'Right hand', space: 'Space',
    holdShift: 'Hold Shift with', holdAltGr: 'Hold AltGr with', press: 'Press with',
    latinWarn: 'Your keyboard is not set to Khmer. Press Win + Space to switch, or enable the built-in Khmer keyboard.',
    enableBuiltin: 'Enable built-in keyboard',
    lessonComplete: 'Lesson complete!', timeUp: 'Time is up!',
    retry: 'Try again', nextLesson: 'Next lesson', close: 'Close',
    completionTime: 'Time used', mistakes: 'Mistakes', progressPct: 'Completed',
    performanceChart: 'Speed and mistakes over time', mostMissed: 'Most missed characters',
    noMistakes: 'No mistakes! Excellent', seconds: 'seconds', errors: 'Mistakes',
    msg3: 'Outstanding! Your typing is very accurate.',
    msg2: 'Great job! Keep practising to get faster.',
    msg1: 'Good! Try to be a little more accurate.',
    msg0: 'Don’t give up! Try again slowly and carefully.',
    progressTitle: 'Student progress', allStudents: 'All students',
    exportCsv: 'Export CSV', clearHistory: 'Clear history',
    confirmClear: 'Delete the practice history currently shown?',
    sessions: 'Sessions', bestSpeed: 'Best speed', avgAccuracy: 'Average accuracy',
    totalTime: 'Total practice', lessonsDone: 'Lessons passed',
    progressChart: 'Progress by session', levelProgress: 'Progress by level',
    history: 'Practice history', date: 'Date', student: 'Student', lesson: 'Lesson', level: 'Level',
    time: 'Time', stars: 'Stars',
    noHistory: 'No practice history yet. Choose a lesson and start practising!',
    done: 'Lesson finished!', fingerGuide: 'Finger colours', thumbs: 'Thumbs',
    notOnLayout: 'This character is not on the standard keyboard',
    helpTitle: 'How to use',
    helpBody: `
      <h6><i class="fa-solid fa-1 me-2"></i>Choose a lesson and duration</h6>
      <p>Pick a lesson from the list (Beginner → Intermediate → Advanced) and a duration: 1, 3, 5, 10, 15 minutes or custom.</p>
      <h6><i class="fa-solid fa-2 me-2"></i>Switch your keyboard to Khmer</h6>
      <p>On Windows: <b>Settings → Time &amp; language → Language</b> → add <b>Khmer</b>, then press <kbd>Win</kbd> + <kbd>Space</kbd> to switch. If you can’t install it, turn on the <b>Built-in Khmer keyboard</b> in settings <i class="fa-solid fa-gear"></i>.</p>
      <h6><i class="fa-solid fa-3 me-2"></i>Follow the guide</h6>
      <p>The character to type has a yellow background. The key and the finger to use light up on the keyboard and the hands. Correct = <span class="text-success fw-bold">green</span>, incorrect = <span class="text-danger fw-bold">red</span>. After a mistake, press <kbd>Backspace</kbd> to delete it and type again.</p>
      <h6><i class="fa-solid fa-4 me-2"></i>How scores are calculated</h6>
      <p><b>CPM</b> = correct characters per minute. <b>WPM</b> = CPM ÷ 5 (international standard). <b>Accuracy</b> = correct ÷ all keystrokes.</p>
      <h6><i class="fa-solid fa-keyboard me-2"></i>Shortcuts</h6>
      <p><kbd>Esc</kbd> pause/resume · On the Windows Khmer keyboard, Space types an invisible zero-width space; the tutor accepts it as a space.</p>`
  }
};
