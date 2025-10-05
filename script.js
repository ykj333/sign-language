// 유아 수화 놀이 앱 JavaScript

class SignLanguageApp {
    constructor() {
        this.currentGame = 'gesture';
        this.isRecording = false;
        this.recognition = null;
        this.particles = [];
        this.celebrationItems = [];
        
        // 수화 문구 데이터 (간단한 설명과 애니메이션 타입)
        this.signPhrases = [
            { text: '사랑합니다', description: '가슴에 손을 대고 원을 그리며', animation: 'love-heart', voice: '사랑합니다' },
            { text: '안녕하세요', description: '손을 흔들며 인사', animation: 'hello-wave', voice: '안녕하세요' },
            { text: '감사합니다', description: '손을 모아 고개 숙임', animation: 'thank-bow', voice: '감사합니다' },
            { text: '좋아요', description: '엄지손가락 세우기', animation: 'thumbs-up', voice: '좋아요' },
            { text: '먹다', description: '손으로 입에 가져가기', animation: 'eat', voice: '먹다' },
            { text: '가다', description: '손으로 앞으로 움직임', animation: 'go-forward', voice: '가다' }
        ];
        
        // 문장놀이를 위한 간단한 수화 문장
        this.signSentences = [
            { signs: ['안녕하세요', '저는', '유아입니다'], correct: '안녕하세요 저는 유아입니다' },
            { signs: ['사랑합니다', '가족을'], correct: '사랑합니다 가족을' },
            { signs: ['감사합니다', '선생님'], correct: '감사합니다 선생님' },
            { signs: ['좋아요', '놀이'], correct: '좋아요 놀이' }
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadGestureGame();
        this.setupVoiceRecognition();
        this.startParticleAnimation();
    }
    
    setupEventListeners() {
        // 네비게이션 버튼들
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchGame(e.target.dataset.game);
            });
        });
        
        // 몸짓 따라하기 버튼
        document.getElementById('follow-gesture')?.addEventListener('click', () => {
            this.startGestureFollow();
        });
        
        // 음성 따라하기 녹음 버튼
        document.getElementById('voice-follow-record')?.addEventListener('click', () => {
            this.toggleVoiceFollowRecording();
        });
        
        // 문장 확인 버튼
        document.getElementById('check-sentence')?.addEventListener('click', () => {
            this.checkSignSentence();
        });
        
        // 음성 구현 따라하기 버튼
        document.getElementById('follow-voice-impl')?.addEventListener('click', () => {
            this.startVoiceImplFollow();
        });
    }
    
    switchGame(game) {
        this.currentGame = game;
        
        // 네비게이션 버튼 활성화 상태 변경
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-game="${game}"]`).classList.add('active');
        
        // 게임 섹션 표시
        document.querySelectorAll('.game-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${game}-game`).classList.add('active');
        
        // 게임별 초기화
        switch(game) {
            case 'gesture':
                this.loadGestureGame();
                break;
            case 'voice-follow':
                this.loadVoiceFollowGame();
                break;
            case 'sentence':
                this.loadSignSentenceGame();
                break;
            case 'voice-impl':
                this.loadVoiceImplGame();
                break;
        }
    }
    
    // 탭 관련 메서드 제거 (더 이상 사용되지 않음)
    
    // 카테고리 관련 메서드 제거 (더 이상 사용되지 않음)
    
    loadGestureGame() {
        const randomPhrase = this.signPhrases[Math.floor(Math.random() * this.signPhrases.length)];
        const phraseDisplay = document.getElementById('gesture-phrase');
        phraseDisplay.innerHTML = `<h3>${randomPhrase.text}</h3><p>${randomPhrase.description}</p>`;
        
        const animationDiv = document.getElementById('gesture-animation');
        animationDiv.innerHTML = `<div class="hand-gesture ${randomPhrase.animation}"></div>`;
        
        this.currentGesturePhrase = randomPhrase;
        this.speakPhrase(randomPhrase.voice);
    }
    
    startGestureFollow() {
        const animationDiv = document.getElementById('gesture-animation');
        animationDiv.classList.add('animate');
        this.showSuccessFlash();
        setTimeout(() => {
            animationDiv.classList.remove('animate');
            this.loadGestureGame();
        }, 3000);
    }
    
    loadVoiceFollowGame() {
        const randomPhrase = this.signPhrases[Math.floor(Math.random() * this.signPhrases.length)];
        const phraseDisplay = document.getElementById('voice-follow-phrase');
        phraseDisplay.textContent = randomPhrase.text;
        
        // 4개 선택지 생성
        const options = [randomPhrase];
        while (options.length < 4) {
            const rand = this.signPhrases[Math.floor(Math.random() * this.signPhrases.length)];
            if (!options.includes(rand)) {
                options.push(rand);
            }
        }
        
        // 섞기
        for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [options[i], options[j]] = [options[j], options[i]];
        }
        
        const optionsContainer = document.getElementById('voice-follow-options');
        optionsContainer.innerHTML = '';
        
        options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'voice-option-btn';
            button.textContent = option.text;
            button.addEventListener('click', () => {
                this.checkVoiceFollow(option, randomPhrase);
            });
            optionsContainer.appendChild(button);
        });
        
        this.currentVoiceFollowPhrase = randomPhrase;
        this.speakPhrase(randomPhrase.voice);
    }
    
    toggleVoiceFollowRecording() {
        if (!this.recognition) return;
        
        const recordBtn = document.getElementById('voice-follow-record');
        
        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }
    
    checkVoiceFollow(selected, correct) {
        const buttons = document.querySelectorAll('.voice-option-btn');
        buttons.forEach(btn => {
            if (btn.textContent === correct.text) {
                btn.classList.add('correct');
                this.showStars(btn);
            } else if (btn.textContent === selected.text && selected !== correct) {
                btn.classList.add('wrong');
            }
            btn.disabled = true;
        });
        
        setTimeout(() => {
            this.loadVoiceFollowGame();
        }, 2000);
    }
    
    loadSignSentenceGame() {
        const sentenceData = this.signSentences[Math.floor(Math.random() * this.signSentences.length)];
        const correctSentence = sentenceData.correct;
        
        // 빈칸 표시
        const display = document.getElementById('sentence-display');
        display.innerHTML = '';
        const blanks = ['___', '___', '___'];
        blanks.forEach((_, index) => {
            const span = document.createElement('span');
            span.className = 'sentence-blank';
            span.textContent = '___';
            span.dataset.index = index;
            display.appendChild(span);
        });
        
        // 수화 선택지 생성
        const signBank = document.getElementById('sign-bank');
        signBank.innerHTML = '';
        
        sentenceData.signs.forEach(sign => {
            const button = document.createElement('button');
            button.className = 'sign-bank-btn';
            button.innerHTML = `<span class="sign-icon">✋</span> ${sign}`;
            button.addEventListener('click', () => {
                this.placeSignInSentence(sign, button);
            });
            signBank.appendChild(button);
        });
        
        this.currentSignSentence = correctSentence;
    }
    
    placeSignInSentence(sign, button) {
        const blanks = document.querySelectorAll('.sentence-blank');
        const emptyBlank = Array.from(blanks).find(blank => blank.textContent === '___');
        
        if (emptyBlank) {
            emptyBlank.innerHTML = `<span class="sign-icon">✋</span> ${sign}`;
            button.style.display = 'none';
            
            const isComplete = Array.from(blanks).every(blank => blank.textContent !== '___');
            if (isComplete) {
                document.getElementById('check-sentence').style.display = 'block';
            }
        }
    }
    
    checkSignSentence() {
        const blanks = document.querySelectorAll('.sentence-blank');
        const userSentence = Array.from(blanks).map(blank => blank.textContent.replace(/<[^>]*>/g, '')).join(' ');
        
        if (userSentence === this.currentSignSentence) {
            blanks.forEach(blank => {
                blank.style.background = '#d4edda';
                blank.style.color = '#155724';
            });
            this.showSuccessFlash();
            setTimeout(() => {
                this.loadSignSentenceGame();
            }, 2000);
        } else {
            blanks.forEach(blank => {
                blank.style.background = '#f8d7da';
                blank.style.color = '#721c24';
            });
        }
    }
    
    loadVoiceImplGame() {
        const randomPhrase = this.signPhrases[Math.floor(Math.random() * this.signPhrases.length)];
        const phraseDisplay = document.getElementById('voice-impl-phrase');
        phraseDisplay.innerHTML = `<h3>${randomPhrase.text}</h3><p>${randomPhrase.description}</p>`;
        
        const animationDiv = document.getElementById('voice-impl-animation');
        animationDiv.innerHTML = `<div class="hand-gesture ${randomPhrase.animation} synchronized"></div>`;
        
        this.currentVoiceImplPhrase = randomPhrase;
        this.speakPhrase(randomPhrase.voice);
    }
    
    startVoiceImplFollow() {
        const animationDiv = document.getElementById('voice-impl-animation');
        animationDiv.classList.add('animate-sync');
        this.showVoiceImplFeedback('따라 따라 해보세요! 🎵', 'success');
        setTimeout(() => {
            animationDiv.classList.remove('animate-sync');
            this.loadVoiceImplGame();
        }, 4000);
    }
    
    speakPhrase(phrase) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(phrase);
            utterance.lang = 'ko-KR';
            utterance.rate = 0.7;
            utterance.pitch = 1.1;
            speechSynthesis.speak(utterance);
        }
    }
    
    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'ko-KR';
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.checkVoiceAnswer(transcript);
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showVoiceFeedback('음성 인식에 실패했습니다. 다시 시도해주세요.', 'error');
            };
        } else {
            console.log('Speech recognition not supported');
            this.showVoiceFeedback('이 브라우저는 음성 인식을 지원하지 않습니다.', 'error');
        }
    }
    
    startRecording() {
        this.isRecording = true;
        const recordBtn = document.getElementById('voice-follow-record');
        recordBtn.textContent = '🔴 듣는 중...';
        recordBtn.classList.add('recording');
        
        try {
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
            this.isRecording = false;
            recordBtn.textContent = '🎤 말하기';
            recordBtn.classList.remove('recording');
        }
    }
    
    stopRecording() {
        this.isRecording = false;
        const recordBtn = document.getElementById('voice-follow-record');
        recordBtn.textContent = '🎤 말하기';
        recordBtn.classList.remove('recording');
        
        if (this.recognition) {
            this.recognition.stop();
        }
    }
    
    checkVoiceAnswer(transcript) {
        const correctPhrase = this.currentVoiceFollowPhrase ? this.currentVoiceFollowPhrase.text : this.currentVoiceWord;
        
        if (transcript.includes(correctPhrase) || this.calculateSimilarity(transcript, correctPhrase) > 0.6) {
            this.showVoiceFeedback('잘했어요! 🎉', 'success');
            this.showSuccessFlash();
        } else {
            this.showVoiceFeedback('조금 더 정확하게 말해보세요! 💪', 'error');
        }
        
        this.stopRecording();
    }
    
    showVoiceImplFeedback(message, type) {
        const feedback = document.getElementById('voice-impl-feedback');
        feedback.textContent = message;
        feedback.className = `feedback ${type}`;
        
        setTimeout(() => {
            feedback.textContent = '';
            feedback.className = 'feedback';
        }, 3000);
    }
    
    showVoiceFeedback(message, type) {
        const feedback = document.querySelector('.feedback') || document.getElementById('voice-feedback');
        if (feedback) {
            feedback.textContent = message;
            feedback.className = `feedback ${type}`;
            
            setTimeout(() => {
                feedback.textContent = '';
                feedback.className = 'feedback';
            }, 3000);
        }
    }
    
    calculateSimilarity(str1, str2) {
        if (str1 === str2) return 1;
        if (str1.length === 0 || str2.length === 0) return 0;
        
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) return 1;
        
        return (longer.length - this.levenshteinDistance(longer, shorter)) / longer.length;
    }
    
    levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    }
    
    // 기존 그래픽 효과 메서드들 유지 (showCelebration, showSuccessFlash, showStars, showMusicNotes, startParticleAnimation, createParticle 등)
    // ... (503-638 라인들은 그대로 유지, 생략)
    
    // 그래픽 효과 메서드들
    startParticleAnimation() {
        const container = document.getElementById('particles-container');
        
        // 배경 파티클 생성
        setInterval(() => {
            if (Math.random() < 0.3) { // 30% 확률로 파티클 생성
                this.createParticle(container);
            }
        }, 2000);
    }
    
    createParticle(container) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // 랜덤 위치 설정
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = '100%';
        
        // 랜덤 색상 설정
        const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
        particle.style.background = `radial-gradient(circle, ${colors[Math.floor(Math.random() * colors.length)]}, #ff9a9e)`;
        
        // 랜덤 크기 설정
        const size = Math.random() * 15 + 10;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        
        container.appendChild(particle);
        this.particles.push(particle);
        
        // 파티클 제거
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
            this.particles = this.particles.filter(p => p !== particle);
        }, 8000);
    }
    
    showCelebration(x, y) {
        const container = document.getElementById('celebration-container');
        const items = ['🎉', '⭐', '🌟', '💫', '✨', '🎊', '🎈'];
        
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                const item = document.createElement('div');
                item.className = 'celebration-item';
                item.textContent = items[Math.floor(Math.random() * items.length)];
                
                // 클릭 위치 주변에 랜덤하게 배치
                const offsetX = (Math.random() - 0.5) * 200;
                const offsetY = (Math.random() - 0.5) * 200;
                item.style.left = (x + offsetX) + 'px';
                item.style.top = (y + offsetY) + 'px';
                
                container.appendChild(item);
                this.celebrationItems.push(item);
                
                // 애니메이션 후 제거
                setTimeout(() => {
                    if (item.parentNode) {
                        item.parentNode.removeChild(item);
                    }
                    this.celebrationItems = this.celebrationItems.filter(c => c !== item);
                }, 2000);
            }, i * 100);
        }
    }
    
    showSuccessFlash() {
        const flash = document.createElement('div');
        flash.className = 'success-flash';
        document.body.appendChild(flash);
        
        setTimeout(() => {
            if (flash.parentNode) {
                flash.parentNode.removeChild(flash);
            }
        }, 1000);
    }
    
    showStars(element) {
        const starsContainer = document.createElement('div');
        starsContainer.className = 'stars';
        
        const rect = element.getBoundingClientRect();
        starsContainer.style.left = rect.left + 'px';
        starsContainer.style.top = rect.top + 'px';
        starsContainer.style.width = rect.width + 'px';
        starsContainer.style.height = rect.height + 'px';
        
        // 별 생성
        for (let i = 0; i < 5; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDelay = Math.random() * 1.5 + 's';
            starsContainer.appendChild(star);
        }
        
        document.body.appendChild(starsContainer);
        
        setTimeout(() => {
            if (starsContainer.parentNode) {
                starsContainer.parentNode.removeChild(starsContainer);
            }
        }, 3000);
    }
    
    showMusicNotes(element) {
        const notes = ['♪', '♫', '♪', '♫'];
        const rect = element.getBoundingClientRect();
        
        notes.forEach((note, index) => {
            setTimeout(() => {
                const noteElement = document.createElement('div');
                noteElement.className = 'music-notes';
                noteElement.textContent = note;
                noteElement.style.left = (rect.left + rect.width / 2 - 15) + 'px';
                noteElement.style.top = (rect.top - 20) + 'px';
                noteElement.style.animationDelay = index * 0.2 + 's';
                
                document.body.appendChild(noteElement);
                
                setTimeout(() => {
                    if (noteElement.parentNode) {
                        noteElement.parentNode.removeChild(noteElement);
                    }
                }, 2000);
            }, index * 200);
        });
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new SignLanguageApp();
});