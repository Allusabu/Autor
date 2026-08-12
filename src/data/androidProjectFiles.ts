export interface ProjectFile {
  path: string;
  name: string;
  language: 'kotlin' | 'xml' | 'groovy' | 'properties' | 'markdown';
  content: string;
  description: string;
}

export const androidProjectFiles: ProjectFile[] = [
  {
    path: 'AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    language: 'xml',
    description: 'Declares the Main Activity and InputMethodService IME keyboard component with proper permissions.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.autotyper.keyboard">

    <!-- No special runtime permissions required. InputMethodService requires standard BIND_INPUT_METHOD permission -->
    
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.AutoTyperKeyboard">

        <!-- Main Configuration Activity -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:label="@string/app_name"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Custom Input Method Service (IME Keyboard) -->
        <!-- BIND_INPUT_METHOD permission ensures only the Android OS can bind to this service -->
        <service
            android:name=".AutoTyperKeyboardService"
            android:exported="true"
            android:label="@string/keyboard_label"
            android:permission="android.permission.BIND_INPUT_METHOD">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>

    </application>

</manifest>`
  },
  {
    path: 'app/src/main/java/com/autotyper/keyboard/MainActivity.kt',
    name: 'MainActivity.kt',
    language: 'kotlin',
    description: 'Main configuration screen allowing users to input text, set speed, toggles, and test keyboard setup.',
    content: `package com.autotyper.keyboard

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.text.Editable
import android.text.TextWatcher
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.materialswitch.MaterialSwitch

/**
 * MainActivity handles user settings configuration and stored text management.
 * Users can paste or write text to be auto-typed, configure typing speed (50ms - 300ms),
 * toggle random pause delays and typo simulations, and open system IME enablement settings.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var settingsManager: SettingsManager
    
    private lateinit var etInputText: EditText
    private lateinit var tvCharCount: TextView
    private lateinit var tvSpeedValue: TextView
    private lateinit var seekSpeed: SeekBar
    private lateinit var switchRandomPauses: MaterialSwitch
    private lateinit var switchTypoSimulation: MaterialSwitch
    private lateinit var btnSave: Button
    private lateinit var btnEnableKeyboard: Button
    private lateinit var btnSelectKeyboard: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        settingsManager = SettingsManager(this)

        initViews()
        loadSavedSettings()
        setupListeners()
    }

    private fun initViews() {
        etInputText = findViewById(R.id.etInputText)
        tvCharCount = findViewById(R.id.tvCharCount)
        tvSpeedValue = findViewById(R.id.tvSpeedValue)
        seekSpeed = findViewById(R.id.seekSpeed)
        switchRandomPauses = findViewById(R.id.switchRandomPauses)
        switchTypoSimulation = findViewById(R.id.switchTypoSimulation)
        btnSave = findViewById(R.id.btnSave)
        btnEnableKeyboard = findViewById(R.id.btnEnableKeyboard)
        btnSelectKeyboard = findViewById(R.id.btnSelectKeyboard)
    }

    /**
     * Loads persisted configurations from SharedPreferences and populates UI controls.
     */
    private fun loadSavedSettings() {
        val savedText = settingsManager.getText()
        etInputText.setText(savedText)
        updateCharCount(savedText.length)

        val speed = settingsManager.getSpeed()
        seekSpeed.progress = speed - 50 // Progress range 0-250 maps to 50ms-300ms
        tvSpeedValue.text = "\${speed} ms / char"

        switchRandomPauses.isChecked = settingsManager.isRandomPausesEnabled()
        switchTypoSimulation.isChecked = settingsManager.isTypoSimulationEnabled()
    }

    /**
     * Binds UI event listeners for interactive setting adjustments.
     */
    private fun setupListeners() {
        // Track character count as text changes
        etInputText.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                updateCharCount(s?.length ?: 0)
            }
            override fun afterTextChanged(s: Editable?) {}
        })

        // Speed SeekBar slider listener (50ms to 300ms range)
        seekSpeed.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                val speedMs = progress + 50
                tvSpeedValue.text = "\$speedMs ms / char"
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) {}
            override fun onStopTrackingTouch(seekBar: SeekBar?) {
                val speedMs = (seekBar?.progress ?: 50) + 50
                settingsManager.saveSpeed(speedMs)
            }
        })

        // Random pauses switch listener
        switchRandomPauses.setOnCheckedChangeListener { _, isChecked ->
            settingsManager.saveRandomPauses(isChecked)
        }

        // Typo simulation switch listener
        switchTypoSimulation.setOnCheckedChangeListener { _, isChecked ->
            settingsManager.saveTypoSimulation(isChecked)
        }

        // Save Button listener
        btnSave.setOnClickListener {
            val textToSave = etInputText.text.toString()
            settingsManager.saveText(textToSave)
            Toast.makeText(this, "Text and configuration saved successfully!", Toast.LENGTH_SHORT).show()
        }

        // Quick action: Open Android system Enable Keyboard Settings
        btnEnableKeyboard.setOnClickListener {
            startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
        }

        // Quick action: Show Android system IME Picker dialog
        btnSelectKeyboard.setOnClickListener {
            val imeManager = getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
            imeManager.showInputMethodPicker()
        }
    }

    private fun updateCharCount(count: Int) {
        tvCharCount.text = "Character Count: $count"
    }
}`
  },
  {
    path: 'app/src/main/java/com/autotyper/keyboard/AutoTyperKeyboardService.kt',
    name: 'AutoTyperKeyboardService.kt',
    language: 'kotlin',
    description: 'Core InputMethodService implementation that hosts the keyboard UI and connects TypingEngine to currentInputConnection.',
    content: `package com.autotyper.keyboard

import android.inputmethodservice.InputMethodService
import android.view.View
import android.widget.Button
import android.widget.ProgressBar
import android.widget.TextView
import com.autotyper.keyboard.TypingEngine.TypingState

/**
 * AutoTyperKeyboardService extends standard Android InputMethodService.
 * It provides a fully functional Android Soft Keyboard that inserts text 
 * character-by-character into any focused input field via InputConnection.
 */
class AutoTyperKeyboardService : InputMethodService(), TypingEngine.TypingEngineListener {

    private lateinit var settingsManager: SettingsManager
    private lateinit var typingEngine: TypingEngine

    private var keyboardView: View? = null
    private var btnStart: Button? = null
    private var btnStop: Button? = null
    private var btnPauseResume: Button? = null
    private var progressBar: ProgressBar? = null
    private var tvStatus: TextView? = null
    private var tvProgressInfo: TextView? = null

    override fun onCreate() {
        super.onCreate()
        settingsManager = SettingsManager(this)
        typingEngine = TypingEngine(this)
    }

    /**
     * Inflates and returns the custom layout for the soft keyboard.
     */
    override fun onCreateInputView(): View {
        keyboardView = layoutInflater.inflate(R.layout.keyboard_view, null)
        initKeyboardViews(keyboardView!!)
        setupKeyboardListeners()
        return keyboardView!!
    }

    /**
     * Called whenever the user focuses an editable text field in any app.
     */
    override fun onStartInputView(info: android.view.inputmethod.EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        updateUiState(TypingState.IDLE, 0, 0)
    }

    /**
     * Called when the keyboard window is hidden or input loses focus.
     */
    override fun onFinishInputView(finishingInput: Boolean) {
        super.onFinishInputView(finishingInput)
        typingEngine.stop()
    }

    private fun initKeyboardViews(view: View) {
        btnStart = view.findViewById(R.id.btnStart)
        btnStop = view.findViewById(R.id.btnStop)
        btnPauseResume = view.findViewById(R.id.btnPauseResume)
        progressBar = view.findViewById(R.id.progressBar)
        tvStatus = view.findViewById(R.id.tvStatus)
        tvProgressInfo = view.findViewById(R.id.tvProgressInfo)
    }

    private fun setupKeyboardListeners() {
        // Start typing saved text from beginning
        btnStart?.setOnClickListener {
            val inputConnection = currentInputConnection
            if (inputConnection == null) {
                tvStatus?.text = "Error: No active input target"
                return@setOnClickListener
            }

            val savedText = settingsManager.getText()
            if (savedText.isEmpty()) {
                tvStatus?.text = "Error: Saved text is empty. Open AutoTyper App to set text."
                return@setOnClickListener
            }

            val speedMs = settingsManager.getSpeed()
            val randomPauses = settingsManager.isRandomPausesEnabled()
            val typoSim = settingsManager.isTypoSimulationEnabled()

            typingEngine.startTyping(inputConnection, savedText, speedMs, randomPauses, typoSim)
        }

        // Stop typing immediately
        btnStop?.setOnClickListener {
            typingEngine.stop()
        }

        // Toggle Pause / Resume
        btnPauseResume?.setOnClickListener {
            if (typingEngine.currentState == TypingState.PAUSED) {
                typingEngine.resume()
            } else if (typingEngine.currentState == TypingState.TYPING) {
                typingEngine.pause()
            }
        }
    }

    // --- TypingEngineListener Implementation ---

    override fun onStateChanged(state: TypingState, currentPos: Int, totalLength: Int) {
        runOnUiThread {
            updateUiState(state, currentPos, totalLength)
        }
    }

    override fun onProgressUpdate(currentPos: Int, totalLength: Int) {
        runOnUiThread {
            if (totalLength > 0) {
                val percent = ((currentPos.toFloat() / totalLength) * 100).toInt()
                progressBar?.progress = percent
                tvProgressInfo?.text = "$currentPos / $totalLength ($percent%)"
            }
        }
    }

    override fun onError(message: String) {
        runOnUiThread {
            tvStatus?.text = "Error: $message"
        }
    }

    private fun updateUiState(state: TypingState, currentPos: Int, totalLength: Int) {
        when (state) {
            TypingState.IDLE -> {
                tvStatus?.text = "Status: Ready"
                btnStart?.isEnabled = true
                btnStop?.isEnabled = false
                btnPauseResume?.isEnabled = false
                btnPauseResume?.text = "Pause"
                progressBar?.progress = 0
                tvProgressInfo?.text = "0 / 0 (0%)"
            }
            TypingState.TYPING -> {
                tvStatus?.text = "Status: Typing..."
                btnStart?.isEnabled = false
                btnStop?.isEnabled = true
                btnPauseResume?.isEnabled = true
                btnPauseResume?.text = "Pause"
            }
            TypingState.PAUSED -> {
                tvStatus?.text = "Status: Paused"
                btnStart?.isEnabled = false
                btnStop?.isEnabled = true
                btnPauseResume?.isEnabled = true
                btnPauseResume?.text = "Resume"
            }
            TypingState.COMPLETED -> {
                tvStatus?.text = "Status: Finished typing!"
                btnStart?.isEnabled = true
                btnStop?.isEnabled = false
                btnPauseResume?.isEnabled = false
                btnPauseResume?.text = "Pause"
                progressBar?.progress = 100
                tvProgressInfo?.text = "$totalLength / $totalLength (100%)"
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        typingEngine.stop()
    }
}`
  },
  {
    path: 'app/src/main/java/com/autotyper/keyboard/TypingEngine.kt',
    name: 'TypingEngine.kt',
    language: 'kotlin',
    description: 'Core execution engine that performs character-by-character commitText(), delays, random pauses, and typo simulations.',
    content: `package com.autotyper.keyboard

import android.os.Handler
import android.os.Looper
import android.view.inputmethod.InputConnection
import java.util.Random

/**
 * TypingEngine performs automated character injection into current InputConnection.
 * Supports adjustable speed delays, random human-like pause patterns, and typo simulations.
 */
class TypingEngine(private val listener: TypingEngineListener) {

    enum class TypingState {
        IDLE, TYPING, PAUSED, COMPLETED
    }

    interface TypingEngineListener {
        fun onStateChanged(state: TypingState, currentPos: Int, totalLength: Int)
        fun onProgressUpdate(currentPos: Int, totalLength: Int)
        fun onError(message: String)
    }

    private val handler = Handler(Looper.getMainLooper())
    private val random = Random()

    private var inputConnection: InputConnection? = null
    private var textToType: String = ""
    private var speedMs: Int = 100
    private var randomPausesEnabled: Boolean = false
    private var typoSimulationEnabled: Boolean = false

    private var currentIndex: Int = 0
    var currentState: TypingState = TypingState.IDLE
        private set

    private val qwertyMap = mapOf(
        'a' to listOf('s', 'q', 'w', 'z'),
        'b' to listOf('v', 'g', 'h', 'n'),
        'c' to listOf('x', 'd', 'v'),
        'd' to listOf('s', 'e', 'r', 'f', 'x', 'c'),
        'e' to listOf('w', 's', 'd', 'r'),
        'f' to listOf('d', 'r', 't', 'g', 'c', 'v'),
        'g' to listOf('f', 't', 'y', 'h', 'v', 'b'),
        'h' to listOf('g', 'y', 'u', 'j', 'b', 'n'),
        'i' to listOf('u', 'j', 'k', 'o'),
        'j' to listOf('h', 'u', 'i', 'k', 'n', 'm'),
        'k' to listOf('j', 'i', 'o', 'l', 'm'),
        'l' to listOf('k', 'o', 'p'),
        'm' to listOf('n', 'j', 'k'),
        'n' to listOf('b', 'h', 'j', 'm'),
        'o' to listOf('i', 'k', 'l', 'p'),
        'p' to listOf('o', 'l'),
        'q' to listOf('w', 'a'),
        'r' to listOf('e', 'd', 'f', 't'),
        's' to listOf('a', 'w', 'e', 'd', 'x', 'z'),
        't' to listOf('r', 'f', 'g', 'y'),
        'u' to listOf('y', 'h', 'j', 'i'),
        'v' to listOf('c', 'f', 'g', 'b'),
        'w' to listOf('q', 'a', 's', 'e'),
        'x' to listOf('z', 's', 'd', 'c'),
        'y' to listOf('t', 'g', 'h', 'u'),
        'z' to listOf('a', 's', 'x')
    )

    /**
     * Starts typing given text into the provided InputConnection.
     */
    fun startTyping(
        ic: InputConnection,
        text: String,
        speed: Int,
        randomPauses: Boolean,
        typoSim: Boolean
    ) {
        stop()

        this.inputConnection = ic
        this.textToType = text
        this.speedMs = speed.coerceIn(50, 300)
        this.randomPausesEnabled = randomPauses
        this.typoSimulationEnabled = typoSim
        this.currentIndex = 0

        currentState = TypingState.TYPING
        listener.onStateChanged(currentState, 0, textToType.length)
        
        typeNextCharacter()
    }

    /**
     * Pauses current typing process.
     */
    fun pause() {
        if (currentState == TypingState.TYPING) {
            currentState = TypingState.PAUSED
            handler.removeCallbacksAndMessages(null)
            listener.onStateChanged(currentState, currentIndex, textToType.length)
        }
    }

    /**
     * Resumes typing from current index.
     */
    fun resume() {
        if (currentState == TypingState.PAUSED) {
            currentState = TypingState.TYPING
            listener.onStateChanged(currentState, currentIndex, textToType.length)
            typeNextCharacter()
        }
    }

    /**
     * Stops typing and resets engine state.
     */
    fun stop() {
        handler.removeCallbacksAndMessages(null)
        currentState = TypingState.IDLE
        currentIndex = 0
        listener.onStateChanged(currentState, 0, textToType.length)
    }

    /**
     * Main recursive step method that processes the next character.
     */
    private fun typeNextCharacter() {
        val ic = inputConnection
        if (currentState != TypingState.TYPING || ic == null) {
            return
        }

        if (currentIndex >= textToType.length) {
            currentState = TypingState.COMPLETED
            listener.onStateChanged(currentState, currentIndex, textToType.length)
            return
        }

        val targetChar = textToType[currentIndex]

        // Check if typo simulation should trigger (~5% chance on alphabetic chars)
        val shouldSimulateTypo = typoSimulationEnabled && 
                targetChar.isLetter() && 
                random.nextFloat() < 0.06f

        if (shouldSimulateTypo) {
            performTypoAndCorrection(targetChar)
        } else {
            // Commit actual target character
            ic.commitText(targetChar.toString(), 1)
            currentIndex++
            listener.onProgressUpdate(currentIndex, textToType.length)

            val delay = calculateNextDelay(targetChar)
            handler.postDelayed({ typeNextCharacter() }, delay)
        }
    }

    /**
     * Simulates human typo: commits wrong key, pauses briefly, deletes using deleteSurroundingText(1, 0), then commits correct key.
     */
    private fun performTypoAndCorrection(correctChar: Char) {
        val ic = inputConnection ?: return
        val lower = correctChar.lowercaseChar()
        val neighbors = qwertyMap[lower] ?: listOf('e', 'a', 's')
        val wrongCharRaw = neighbors[random.nextInt(neighbors.size)]
        val wrongChar = if (correctChar.isUpperCase()) wrongCharRaw.uppercaseChar() else wrongCharRaw

        // 1. Commit wrong character
        ic.commitText(wrongChar.toString(), 1)

        // 2. Delay before noticing mistake (150ms - 350ms)
        val typoNoticeDelay = random.nextInt(200) + 150L
        handler.postDelayed({
            if (currentState != TypingState.TYPING) return@postDelayed

            // 3. Delete wrong character using standard InputConnection.deleteSurroundingText(1, 0)
            ic.deleteSurroundingText(1, 0)

            // 4. Delay before correcting (100ms - 250ms)
            val correctionDelay = random.nextInt(150) + 100L
            handler.postDelayed({
                if (currentState != TypingState.TYPING) return@postDelayed

                // 5. Commit correct character
                ic.commitText(correctChar.toString(), 1)
                currentIndex++
                listener.onProgressUpdate(currentIndex, textToType.length)

                // Continue typing next characters
                val nextDelay = calculateNextDelay(correctChar)
                handler.postDelayed({ typeNextCharacter() }, nextDelay)

            }, correctionDelay)

        }, typoNoticeDelay)
    }

    /**
     * Calculates delay for next character insertion based on base speed & random pause toggle.
     */
    private fun calculateNextDelay(currentChar: Char): Long {
        // Base delay with slight jitter (+/- 20ms)
        val jitter = random.nextInt(40) - 20
        var delay = (speedMs + jitter).coerceAtLeast(20).toLong()

        // Random pause logic: 10% chance after punctuation or space
        if (randomPausesEnabled) {
            if (currentChar in ".!?,;\n" && random.nextFloat() < 0.5f) {
                // Pause for 400ms - 1000ms after sentence boundaries
                delay += random.nextInt(600) + 400L
            } else if (currentChar == ' ' && random.nextFloat() < 0.12f) {
                // Occasional thinking pause between words
                delay += random.nextInt(350) + 200L
            }
        }

        return delay
    }
}`
  },
  {
    path: 'app/src/main/java/com/autotyper/keyboard/SettingsManager.kt',
    name: 'SettingsManager.kt',
    language: 'kotlin',
    description: 'Wrapper around SharedPreferences for storing auto-typer text, speed, pauses, and typo options.',
    content: `package com.autotyper.keyboard

import android.content.Context
import android.content.SharedPreferences

/**
 * SettingsManager provides persistent storage access using Android SharedPreferences.
 * Keeps user settings in sync between the MainActivity configuration screen and AutoTyperKeyboardService IME.
 */
class SettingsManager(context: Context) {

    companion object {
        private const val PREF_NAME = "autotyper_preferences"
        private const val KEY_TEXT = "key_auto_typer_text"
        private const val KEY_SPEED = "key_typing_speed_ms"
        private const val KEY_RANDOM_PAUSES = "key_random_pauses"
        private const val KEY_TYPO_SIMULATION = "key_typo_simulation"

        private const val DEFAULT_TEXT = "Hello! This is automated typing test via Android Input Method Editor."
        private const val DEFAULT_SPEED = 120 // ms per char
    }

    private val prefs: SharedPreferences =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)

    fun saveText(text: String) {
        prefs.edit().putString(KEY_TEXT, text).apply()
    }

    fun getText(): String {
        return prefs.getString(KEY_TEXT, DEFAULT_TEXT) ?: DEFAULT_TEXT
    }

    fun saveSpeed(speedMs: Int) {
        prefs.edit().putInt(KEY_SPEED, speedMs.coerceIn(50, 300)).apply()
    }

    fun getSpeed(): Int {
        return prefs.getInt(KEY_SPEED, DEFAULT_SPEED)
    }

    fun saveRandomPauses(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_RANDOM_PAUSES, enabled).apply()
    }

    fun isRandomPausesEnabled(): Boolean {
        return prefs.getBoolean(KEY_RANDOM_PAUSES, false)
    }

    fun saveTypoSimulation(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_TYPO_SIMULATION, enabled).apply()
    }

    fun isTypoSimulationEnabled(): Boolean {
        return prefs.getBoolean(KEY_TYPO_SIMULATION, false)
    }
}`
  },
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    name: 'activity_main.xml',
    language: 'xml',
    description: 'Material Design 3 XML layout for MainActivity.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:fillViewport="true"
    android:background="?android:attr/colorBackground">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <!-- Title Header -->
        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="@string/app_name"
            android:textSize="26sp"
            android:textStyle="bold"
            android:textColor="?attr/colorPrimary" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Configure text &amp; speed for standard IME typing"
            android:textSize="14sp"
            android:textColor="?android:attr/textColorSecondary" />

        <!-- Input Text Card -->
        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardCornerRadius="16dp"
            app:cardElevation="2dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="Text to Auto-Type"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <EditText
                    android:id="@+id/etInputText"
                    android:layout_width="match_parent"
                    android:layout_height="140dp"
                    android:layout_marginTop="10dp"
                    android:background="@drawable/bg_input_border"
                    android:gravity="top|start"
                    android:hint="Type or paste target text here..."
                    android:importantForAutofill="no"
                    android:inputType="textMultiLine"
                    android:padding="12dp"
                    android:textSize="15sp" />

                <TextView
                    android:id="@+id/tvCharCount"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_gravity="end"
                    android:layout_marginTop="6dp"
                    android:text="Character Count: 0"
                    android:textSize="12sp"
                    android:textColor="?android:attr/textColorSecondary" />

            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Speed & Engine Settings Card -->
        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardCornerRadius="16dp"
            app:cardElevation="2dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="Typing Engine Settings"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <!-- Speed Control -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:orientation="horizontal">

                    <TextView
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="Typing Speed:"
                        android:textSize="14sp" />

                    <TextView
                        android:id="@+id/tvSpeedValue"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="120 ms / char"
                        android:textStyle="bold"
                        android:textColor="?attr/colorPrimary" />
                </LinearLayout>

                <SeekBar
                    android:id="@+id/seekSpeed"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:max="250"
                    android:progress="70" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="horizontal">
                    <TextView
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="Fast (50ms)"
                        android:textSize="11sp"
                        android:textColor="?android:attr/textColorSecondary" />
                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="Slow (300ms)"
                        android:textSize="11sp"
                        android:textColor="?android:attr/textColorSecondary" />
                </LinearLayout>

                <View
                    android:layout_width="match_parent"
                    android:layout_height="1dp"
                    android:layout_marginVertical="14dp"
                    android:background="#1F000000" />

                <!-- Random Pauses Switch -->
                <com.google.android.material.materialswitch.MaterialSwitch
                    android:id="@+id/switchRandomPauses"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="Random Pauses (Punctuation &amp; Spaces)" />

                <!-- Typo Simulation Switch -->
                <com.google.android.material.materialswitch.MaterialSwitch
                    android:id="@+id/switchTypoSimulation"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:text="Typo Simulation (Auto Correct Errors)" />

            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Actions -->
        <Button
            android:id="@+id/btnSave"
            android:layout_width="match_parent"
            android:layout_height="52dp"
            android:layout_marginTop="20dp"
            android:text="Save Configuration"
            app:cornerRadius="12dp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:orientation="horizontal">

            <Button
                android:id="@+id/btnEnableKeyboard"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_weight="1"
                android:layout_marginEnd="6dp"
                android:text="Enable IME"
                app:cornerRadius="10dp" />

            <Button
                android:id="@+id/btnSelectKeyboard"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_weight="1"
                android:layout_marginStart="6dp"
                android:text="Switch Keyboard"
                app:cornerRadius="10dp" />

        </LinearLayout>

    </LinearLayout>
</ScrollView>`
  },
  {
    path: 'app/src/main/res/layout/keyboard_view.xml',
    name: 'keyboard_view.xml',
    language: 'xml',
    description: 'XML layout for custom InputMethodService keyboard view containing Start, Stop, Pause/Resume, and Progress Indicator.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    android:background="#F3F4F6"
    android:elevation="8dp"
    android:padding="12dp">

    <!-- Top Status & Progress Bar -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingBottom="8dp">

        <TextView
            android:id="@+id/tvStatus"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="Status: Ready"
            android:textSize="13sp"
            android:textStyle="bold"
            android:textColor="#374151" />

        <TextView
            android:id="@+id/tvProgressInfo"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="0 / 0 (0%)"
            android:textSize="12sp"
            android:textColor="#6B7280" />

    </LinearLayout>

    <!-- Progress Indicator Bar -->
    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="6dp"
        android:layout_marginBottom="12dp"
        android:max="100"
        android:progress="0"
        android:progressDrawable="@drawable/custom_progress_drawable" />

    <!-- Control Buttons Deck -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:orientation="horizontal">

        <Button
            android:id="@+id/btnStart"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:layout_marginEnd="4dp"
            android:text="Start"
            android:backgroundTint="#2563EB"
            android:textColor="#FFFFFF"
            android:textSize="14sp"
            android:textStyle="bold"
            app:cornerRadius="8dp" />

        <Button
            android:id="@+id/btnPauseResume"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:layout_marginHorizontal="4dp"
            android:text="Pause"
            android:enabled="false"
            android:backgroundTint="#D97706"
            android:textColor="#FFFFFF"
            android:textSize="14sp"
            android:textStyle="bold"
            app:cornerRadius="8dp" />

        <Button
            android:id="@+id/btnStop"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:layout_marginStart="4dp"
            android:text="Stop"
            android:enabled="false"
            android:backgroundTint="#DC2626"
            android:textColor="#FFFFFF"
            android:textSize="14sp"
            android:textStyle="bold"
            app:cornerRadius="8dp" />

    </LinearLayout>

</LinearLayout>`
  },
  {
    path: 'app/src/main/res/xml/method.xml',
    name: 'method.xml',
    language: 'xml',
    description: 'Android InputMethod metadata configuration descriptor.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<!-- Required metadata definition for standard Android InputMethodService -->
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:isDefault="false"
    android:supportsSwitchingToNextInputMethod="true">
    <subtype
        android:label="@string/keyboard_label"
        android:imeSubtypeLocale="en_US"
        android:imeSubtypeMode="keyboard" />
</input-method>`
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    language: 'xml',
    description: 'Application localized strings.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">AutoTyper Keyboard</string>
    <string name="keyboard_label">AutoTyper Soft Keyboard</string>
</resources>`
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    name: 'colors.xml',
    language: 'xml',
    description: 'Color definitions.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="purple_500">#6200EE</color>
    <color name="purple_700">#3700B3</color>
    <color name="teal_200">#03DAC5</color>
    <color name="teal_700">#018786</color>
    <color name="black">#FF000000</color>
    <color name="white">#FFFFFFFF</color>
</resources>`
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    name: 'themes.xml',
    language: 'xml',
    description: 'Material 3 App Themes.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.AutoTyperKeyboard" parent="Theme.Material3.DayNight.NoActionBar">
        <!-- Primary brand colors -->
        <item name="colorPrimary">#2563EB</item>
        <item name="colorOnPrimary">#FFFFFF</item>
        <item name="colorSecondary">#475569</item>
        <item name="colorOnSecondary">#FFFFFF</item>
    </style>
</resources>`
  },
  {
    path: 'build.gradle.kts',
    name: 'build.gradle.kts (Project)',
    language: 'groovy',
    description: 'Root Gradle build configuration file.',
    content: `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
}`
  },
  {
    path: 'app/build.gradle.kts',
    name: 'build.gradle.kts (App)',
    language: 'groovy',
    description: 'App module Gradle build dependencies, compileSdk, minSdk, and Material 3 dependencies.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.autotyper.keyboard"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.autotyper.keyboard"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")
    implementation("androidx.constraintlayout:constraintlayout:2.1.4")
}`
  },
  {
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    language: 'groovy',
    description: 'Gradle repository settings.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "AutoTyper Keyboard"
include(":app")`
  },
  {
    path: 'gradle.properties',
    name: 'gradle.properties',
    language: 'properties',
    description: 'Gradle build properties.',
    content: `android.useAndroidX=true
android.enableJetifier=true
org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
kotlin.code.style=official`
  }
];
