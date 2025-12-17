/**
 * UIManager - Manages UI updates and game over screen
 * Requirements: 4.4, 5.1, 5.2, 5.3 - UI updates and statistics display
 */

export class UIManager {
    constructor() {
        this.scoreElement = null;
        this.lengthElement = null;
        this.speedElement = null;
        this.gameOverScreen = null;
        this.highScore = 0;
        this.difficultyManager = null;
        
        // Load high score from localStorage
        this.loadHighScore();
    }

    /**
     * Initialize UI elements
     * Requirements: 4.4 - UI element management
     */
    init() {
        // Get UI elements
        this.scoreElement = document.getElementById('score');
        this.lengthElement = document.getElementById('length');
        this.speedElement = document.getElementById('speed');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        
        // Initialize display
        this.updateScore(0, 1, 150);
        
        // Set up keyboard shortcuts for game over screen
        this.setupGameOverKeyboardShortcuts();
        
        console.log('UIManager initialized successfully');
    }

    /**
     * Update score display with all game statistics
     * Requirements: 5.1, 5.3 - Score display and statistics
     * @param {number} score - Current score
     * @param {number} length - Snake length
     * @param {number} speed - Game speed
     * @param {Object} difficultyManager - Optional difficulty manager for enhanced stats
     */
    updateScore(score, length, speed, difficultyManager = null) {
        if (this.scoreElement) {
            this.scoreElement.textContent = `Score: ${score}`;
        }
        
        if (this.lengthElement) {
            this.lengthElement.textContent = `Length: ${length}`;
        }
        
        if (this.speedElement) {
            let displayText = '';
            
            if (difficultyManager) {
                // Show difficulty level instead of raw speed
                const difficultyLevel = difficultyManager.getDifficultyLevel();
                displayText = `Difficulty: ${difficultyLevel}/10`;
            } else {
                // Fallback to speed level calculation
                const speedLevel = Math.max(1, Math.floor((500 - speed) / 50));
                displayText = `Speed: ${speedLevel}`;
            }
            
            this.speedElement.textContent = displayText;
        }
        
        // Store reference to difficulty manager for other methods
        if (difficultyManager) {
            this.difficultyManager = difficultyManager;
        }
    }

    /**
     * Show game over screen with final statistics
     * Requirements: 5.2, 5.4 - Final statistics and high score display
     * @param {Object} stats - Game statistics object
     */
    showGameOver(stats) {
        if (!this.gameOverScreen) return;
        
        // Update persistent statistics
        const persistentStats = this.updatePersistentStats(stats);
        const isNewHighScore = stats.score === persistentStats.highScore && stats.score > 0;
        
        // Update final stats elements
        const finalScoreElement = document.getElementById('finalScore');
        const finalLengthElement = document.getElementById('finalLength');
        const highScoreElement = document.getElementById('highScore');
        
        if (finalScoreElement) {
            finalScoreElement.textContent = stats.score;
            // Highlight new high score
            if (isNewHighScore) {
                finalScoreElement.style.color = '#ffff00';
                finalScoreElement.style.textShadow = '0 0 10px #ffff00';
            } else {
                finalScoreElement.style.color = '#00ff41';
                finalScoreElement.style.textShadow = '0 0 5px #00ff41';
            }
        }
        
        if (finalLengthElement) {
            finalLengthElement.textContent = stats.length;
        }
        
        if (highScoreElement) {
            highScoreElement.textContent = persistentStats.highScore;
        }
        
        // Add additional stats including persistent data
        this.displayAdditionalStats(stats, persistentStats);
        
        // Add game over reason if available
        this.displayGameOverReason(stats);
        
        // Show the screen with animation
        this.gameOverScreen.classList.remove('hidden');
        this.animateGameOverScreen();
        
        // Add new high score message if applicable
        if (isNewHighScore) {
            this.showNewHighScoreMessage();
        }
        
        // Focus the play again button for keyboard accessibility
        setTimeout(() => {
            const playAgainBtn = document.getElementById('playAgainBtn');
            if (playAgainBtn) {
                playAgainBtn.focus();
            }
        }, 500);
    }

    /**
     * Display additional game statistics
     * Requirements: 5.2 - Comprehensive final statistics
     * @param {Object} stats - Game statistics
     * @param {Object} persistentStats - Optional persistent statistics
     */
    displayAdditionalStats(stats, persistentStats = null) {
        // Create or update additional stats display
        let additionalStats = this.gameOverScreen.querySelector('.additional-stats');
        if (!additionalStats) {
            additionalStats = document.createElement('div');
            additionalStats.className = 'additional-stats';
            additionalStats.style.cssText = `
                margin: 15px 0;
                font-size: 0.9rem;
                color: #00ff41;
                opacity: 0.8;
                line-height: 1.4;
            `;
            
            const finalStats = this.gameOverScreen.querySelector('.final-stats');
            if (finalStats) {
                finalStats.appendChild(additionalStats);
            }
        }
        
        // Format survival time
        const minutes = Math.floor(stats.survivalTime / 60000);
        const seconds = Math.floor((stats.survivalTime % 60000) / 1000);
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Calculate food collection rate
        const collectionRate = stats.survivalTime > 0 ? 
            (stats.foodCollected / (stats.survivalTime / 1000)).toFixed(2) : '0.00';
        
        let statsHTML = `
            <p>Survival Time: ${timeString}</p>
            <p>Food Collected: ${stats.foodCollected}</p>
            <p>Collection Rate: ${collectionRate}/sec</p>
        `;
        
        // Add difficulty statistics if available
        if (this.difficultyManager) {
            const perfStats = this.difficultyManager.getPerformanceStats();
            const finalDifficulty = this.difficultyManager.getDifficultyLevel();
            
            statsHTML += `
                <p>Final Difficulty: ${finalDifficulty}/10</p>
            `;
            
            // Show performance summary if we have history
            if (perfStats.gamesPlayed > 1) {
                const avgScore = Math.round(perfStats.averageScore);
                const avgTime = Math.round(perfStats.averageSurvival / 1000);
                
                statsHTML += `
                    <hr style="border: 1px solid #00ff41; margin: 10px 0; opacity: 0.3;">
                    <p style="font-size: 0.8rem; opacity: 0.7;">Session Stats:</p>
                    <p style="font-size: 0.8rem;">Games Played: ${perfStats.gamesPlayed}</p>
                    <p style="font-size: 0.8rem;">Avg Score: ${avgScore}</p>
                    <p style="font-size: 0.8rem;">Avg Survival: ${avgTime}s</p>
                `;
            }
        }
        
        // Add persistent statistics if available
        if (persistentStats && persistentStats.totalGamesPlayed > 1) {
            const totalMinutes = Math.round(persistentStats.totalPlayTime / 60000);
            const longestMinutes = Math.floor(persistentStats.longestSurvival / 60000);
            const longestSeconds = Math.floor((persistentStats.longestSurvival % 60000) / 1000);
            const longestTime = `${longestMinutes}:${longestSeconds.toString().padStart(2, '0')}`;
            
            statsHTML += `
                <hr style="border: 1px solid #00ff41; margin: 10px 0; opacity: 0.3;">
                <p style="font-size: 0.8rem; opacity: 0.7;">All-Time Stats:</p>
                <p style="font-size: 0.8rem;">Total Games: ${persistentStats.totalGamesPlayed}</p>
                <p style="font-size: 0.8rem;">Avg Score: ${persistentStats.averageScore}</p>
                <p style="font-size: 0.8rem;">Total Time: ${totalMinutes}m</p>
                <p style="font-size: 0.8rem;">Best Survival: ${longestTime}</p>
            `;
        }
        }
        
        additionalStats.innerHTML = statsHTML;
    }

    /**
     * Show new high score message
     * Requirements: 5.4 - High score achievement highlighting
     */
    showNewHighScoreMessage() {
        const message = document.createElement('div');
        message.textContent = 'NEW HIGH SCORE!';
        message.style.cssText = `
            position: absolute;
            top: -30px;
            left: 50%;
            transform: translateX(-50%);
            color: #ffff00;
            font-size: 1.2rem;
            font-weight: bold;
            text-shadow: 0 0 15px #ffff00;
            animation: pulse 1s ease-in-out infinite;
        `;
        
        this.gameOverScreen.style.position = 'relative';
        this.gameOverScreen.appendChild(message);
        
        // Remove message after 3 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    }

    /**
     * Hide game over screen
     * Requirements: 4.4 - UI state management
     */
    hideGameOver() {
        if (this.gameOverScreen) {
            this.gameOverScreen.classList.add('hidden');
            
            // Clean up any additional elements
            const additionalStats = this.gameOverScreen.querySelector('.additional-stats');
            if (additionalStats) {
                additionalStats.remove();
            }
        }
    }

    /**
     * Load high score from localStorage
     * Requirements: 5.5 - High score persistence
     */
    loadHighScore() {
        try {
            const saved = localStorage.getItem('snakeHighScore');
            this.highScore = saved ? parseInt(saved, 10) : 0;
            
            // Validate the loaded high score
            if (isNaN(this.highScore) || this.highScore < 0) {
                this.highScore = 0;
            }
            
            console.log(`Loaded high score: ${this.highScore}`);
        } catch (error) {
            console.warn('Could not load high score from localStorage:', error);
            this.highScore = 0;
        }
    }

    /**
     * Save high score to localStorage
     * Requirements: 5.5 - High score persistence
     */
    saveHighScore() {
        try {
            localStorage.setItem('snakeHighScore', this.highScore.toString());
            console.log(`Saved high score: ${this.highScore}`);
        } catch (error) {
            console.warn('Could not save high score to localStorage:', error);
        }
    }

    /**
     * Load all game data from localStorage
     * Requirements: 5.5 - Comprehensive game data persistence
     * @returns {Object} Loaded game data
     */
    loadGameData() {
        try {
            const gameDataStr = localStorage.getItem('snakeGameData');
            if (!gameDataStr) {
                return this.getDefaultGameData();
            }
            
            const gameData = JSON.parse(gameDataStr);
            
            // Validate and merge with defaults
            const defaultData = this.getDefaultGameData();
            const validatedData = {
                ...defaultData,
                ...gameData,
                highScore: Math.max(0, parseInt(gameData.highScore) || 0),
                totalGamesPlayed: Math.max(0, parseInt(gameData.totalGamesPlayed) || 0),
                totalScore: Math.max(0, parseInt(gameData.totalScore) || 0),
                totalPlayTime: Math.max(0, parseInt(gameData.totalPlayTime) || 0),
                longestSurvival: Math.max(0, parseInt(gameData.longestSurvival) || 0)
            };
            
            // Update high score reference
            this.highScore = validatedData.highScore;
            
            console.log('Loaded game data:', validatedData);
            return validatedData;
            
        } catch (error) {
            console.warn('Could not load game data from localStorage:', error);
            return this.getDefaultGameData();
        }
    }

    /**
     * Save all game data to localStorage
     * Requirements: 5.5 - Comprehensive game data persistence
     * @param {Object} gameData - Game data to save
     */
    saveGameData(gameData) {
        try {
            const dataToSave = {
                ...gameData,
                lastUpdated: Date.now()
            };
            
            localStorage.setItem('snakeGameData', JSON.stringify(dataToSave));
            console.log('Saved game data:', dataToSave);
        } catch (error) {
            console.warn('Could not save game data to localStorage:', error);
        }
    }

    /**
     * Get default game data structure
     * @returns {Object} Default game data
     */
    getDefaultGameData() {
        return {
            highScore: 0,
            totalGamesPlayed: 0,
            totalScore: 0,
            totalPlayTime: 0,
            longestSurvival: 0,
            averageScore: 0,
            lastPlayed: null,
            version: '1.0'
        };
    }

    /**
     * Update persistent game statistics
     * Requirements: 5.5 - Track comprehensive game statistics
     * @param {Object} gameStats - Statistics from completed game
     */
    updatePersistentStats(gameStats) {
        const currentData = this.loadGameData();
        
        // Update statistics
        currentData.totalGamesPlayed += 1;
        currentData.totalScore += gameStats.score;
        currentData.totalPlayTime += gameStats.survivalTime;
        currentData.lastPlayed = Date.now();
        
        // Update records
        if (gameStats.score > currentData.highScore) {
            currentData.highScore = gameStats.score;
            this.highScore = gameStats.score;
        }
        
        if (gameStats.survivalTime > currentData.longestSurvival) {
            currentData.longestSurvival = gameStats.survivalTime;
        }
        
        // Calculate average score
        currentData.averageScore = Math.round(currentData.totalScore / currentData.totalGamesPlayed);
        
        // Save updated data
        this.saveGameData(currentData);
        
        return currentData;
    }

    /**
     * Get persistent game statistics
     * Requirements: 5.5 - Retrieve saved statistics
     * @returns {Object} Persistent game statistics
     */
    getPersistentStats() {
        return this.loadGameData();
    }

    /**
     * Clear all persistent data (for testing or reset)
     * Requirements: 5.5 - Data management
     */
    clearPersistentData() {
        try {
            localStorage.removeItem('snakeHighScore');
            localStorage.removeItem('snakeGameData');
            this.highScore = 0;
            console.log('Cleared all persistent data');
        } catch (error) {
            console.warn('Could not clear persistent data:', error);
        }
    }

    /**
     * Get current high score
     * @returns {number} Current high score
     */
    getHighScore() {
        return this.highScore;
    }

    /**
     * Reset high score (for testing purposes)
     */
    resetHighScore() {
        this.highScore = 0;
        this.saveHighScore();
    }

    /**
     * Create and display live statistics panel
     * Requirements: 5.3 - Show current game stats during gameplay
     */
    createLiveStatsPanel() {
        // Check if panel already exists
        let statsPanel = document.getElementById('liveStatsPanel');
        if (statsPanel) {
            return statsPanel;
        }
        
        // Create the panel
        statsPanel = document.createElement('div');
        statsPanel.id = 'liveStatsPanel';
        statsPanel.className = 'live-stats-panel';
        statsPanel.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.8);
            border: 2px solid #00ff41;
            border-radius: 5px;
            padding: 10px;
            font-family: 'Orbitron', monospace;
            font-size: 0.8rem;
            color: #00ff41;
            min-width: 150px;
            z-index: 100;
            display: none;
        `;
        
        // Add to game area
        const gameArea = document.querySelector('.game-area');
        if (gameArea) {
            gameArea.style.position = 'relative';
            gameArea.appendChild(statsPanel);
        }
        
        return statsPanel;
    }

    /**
     * Update live statistics panel
     * Requirements: 5.3 - Real-time statistics display
     * @param {Object} gameData - Current game data
     */
    updateLiveStats(gameData) {
        const statsPanel = this.createLiveStatsPanel();
        
        if (!statsPanel || !this.difficultyManager) {
            return;
        }
        
        const perfStats = this.difficultyManager.getPerformanceStats();
        const currentTime = Date.now();
        const gameStartTime = gameData.startTime || currentTime;
        const elapsedTime = Math.floor((currentTime - gameStartTime) / 1000);
        
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        statsPanel.innerHTML = `
            <div style="text-align: center; margin-bottom: 8px; font-weight: bold;">
                Live Stats
            </div>
            <div>Time: ${timeString}</div>
            <div>Score: ${gameData.score || 0}</div>
            <div>Length: ${gameData.length || 1}</div>
            <div>Food: ${gameData.foodCollected || 0}</div>
            <div>Difficulty: ${this.difficultyManager.getDifficultyLevel()}/10</div>
            ${perfStats.gamesPlayed > 0 ? `
                <hr style="border: 1px solid #00ff41; margin: 5px 0; opacity: 0.3;">
                <div style="font-size: 0.7rem; opacity: 0.8;">
                    Best: ${Math.round(perfStats.bestScore)}
                </div>
            ` : ''}
        `;
    }

    /**
     * Toggle live statistics panel visibility
     * Requirements: 5.3 - Optional statistics display
     */
    toggleLiveStats() {
        const statsPanel = this.createLiveStatsPanel();
        if (statsPanel.style.display === 'none') {
            statsPanel.style.display = 'block';
            return true; // Panel is now visible
        } else {
            statsPanel.style.display = 'none';
            return false; // Panel is now hidden
        }
    }

    /**
     * Hide live statistics panel
     */
    hideLiveStats() {
        const statsPanel = document.getElementById('liveStatsPanel');
        if (statsPanel) {
            statsPanel.style.display = 'none';
        }
    }

    /**
     * Display game over reason
     * Requirements: 5.2 - Comprehensive final statistics
     * @param {Object} stats - Game statistics
     */
    displayGameOverReason(stats) {
        // Create or update game over reason display
        let reasonElement = this.gameOverScreen.querySelector('.game-over-reason');
        if (!reasonElement) {
            reasonElement = document.createElement('div');
            reasonElement.className = 'game-over-reason';
            reasonElement.style.cssText = `
                margin: 10px 0;
                font-size: 0.9rem;
                color: #ff6666;
                font-style: italic;
            `;
            
            const finalStats = this.gameOverScreen.querySelector('.final-stats');
            if (finalStats) {
                finalStats.insertBefore(reasonElement, finalStats.firstChild);
            }
        }
        
        // Determine game over reason based on stats
        let reason = 'Game ended';
        
        if (stats.length <= 3 && stats.survivalTime < 5000) {
            reason = 'Quick collision - try using AI hints!';
        } else if (stats.length > 15) {
            reason = 'Impressive length achieved!';
        } else if (stats.survivalTime > 60000) {
            reason = 'Great survival time!';
        } else if (stats.foodCollected > 20) {
            reason = 'Excellent food collection!';
        } else {
            reason = 'Keep practicing to improve!';
        }
        
        reasonElement.textContent = reason;
    }

    /**
     * Animate game over screen entrance
     * Requirements: 4.3 - Visual effects for better user experience
     */
    animateGameOverScreen() {
        if (!this.gameOverScreen) return;
        
        // Add entrance animation
        this.gameOverScreen.style.transform = 'translate(-50%, -50%) scale(0.8)';
        this.gameOverScreen.style.opacity = '0';
        
        // Animate in
        setTimeout(() => {
            this.gameOverScreen.style.transition = 'all 0.3s ease-out';
            this.gameOverScreen.style.transform = 'translate(-50%, -50%) scale(1)';
            this.gameOverScreen.style.opacity = '1';
        }, 50);
        
        // Add pulsing effect to play again button
        setTimeout(() => {
            const playAgainBtn = document.getElementById('playAgainBtn');
            if (playAgainBtn) {
                playAgainBtn.style.animation = 'pulse 2s ease-in-out infinite';
            }
        }, 500);
    }

    /**
     * Add keyboard shortcuts for game over screen
     * Requirements: 6.3 - Enhanced restart functionality
     */
    setupGameOverKeyboardShortcuts() {
        const handleKeyPress = (event) => {
            if (!this.gameOverScreen || this.gameOverScreen.classList.contains('hidden')) {
                return;
            }
            
            switch (event.key) {
                case 'Enter':
                case ' ': // Spacebar
                    event.preventDefault();
                    const playAgainBtn = document.getElementById('playAgainBtn');
                    if (playAgainBtn) {
                        playAgainBtn.click();
                    }
                    break;
                case 'Escape':
                    event.preventDefault();
                    this.hideGameOver();
                    break;
            }
        };
        
        // Remove existing listener if any
        document.removeEventListener('keydown', this.gameOverKeyHandler);
        
        // Add new listener
        this.gameOverKeyHandler = handleKeyPress;
        document.addEventListener('keydown', handleKeyPress);
    }

    /**
     * Enhanced hide game over screen with cleanup
     * Requirements: 6.3 - Proper screen management
     */
    hideGameOver() {
        if (this.gameOverScreen) {
            // Add exit animation
            this.gameOverScreen.style.transition = 'all 0.2s ease-in';
            this.gameOverScreen.style.transform = 'translate(-50%, -50%) scale(0.9)';
            this.gameOverScreen.style.opacity = '0';
            
            setTimeout(() => {
                this.gameOverScreen.classList.add('hidden');
                this.gameOverScreen.style.transition = '';
                this.gameOverScreen.style.transform = '';
                this.gameOverScreen.style.opacity = '';
                
                // Clean up any additional elements
                const additionalStats = this.gameOverScreen.querySelector('.additional-stats');
                if (additionalStats) {
                    additionalStats.remove();
                }
                
                const reasonElement = this.gameOverScreen.querySelector('.game-over-reason');
                if (reasonElement) {
                    reasonElement.remove();
                }
                
                // Remove button animation
                const playAgainBtn = document.getElementById('playAgainBtn');
                if (playAgainBtn) {
                    playAgainBtn.style.animation = '';
                }
            }, 200);
        }
        
        // Hide live stats panel when game over screen is hidden
        this.hideLiveStats();
    }

    /**
     * Add restart confirmation for long games
     * Requirements: 6.3 - Enhanced restart functionality
     * @param {Object} stats - Current game statistics
     * @returns {boolean} True if restart should proceed
     */
    confirmRestart(stats) {
        // Only show confirmation for significant progress
        if (stats && (stats.score > 100 || stats.survivalTime > 30000)) {
            return confirm(
                `Are you sure you want to restart?\n\n` +
                `Current Score: ${stats.score}\n` +
                `Survival Time: ${Math.round(stats.survivalTime / 1000)}s\n\n` +
                `This progress will be lost.`
            );
        }
        return true;
    }

    /**
     * Show quick restart notification
     * Requirements: 6.3 - User feedback for restart
     */
    showRestartNotification() {
        const notification = document.createElement('div');
        notification.textContent = 'Game Restarted!';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 255, 65, 0.9);
            color: #000;
            padding: 10px 20px;
            border-radius: 5px;
            font-family: 'Orbitron', monospace;
            font-weight: bold;
            z-index: 9999;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 2000);
    }
}