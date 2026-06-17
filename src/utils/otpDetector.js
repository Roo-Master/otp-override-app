// Advanced OTP Detection using AI-like pattern matching
class OTPDetector {
    constructor() {
        this.patterns = [];
        this.learnedPatterns = [];
        this.confidenceThreshold = 0.7;
    }

    // Pattern database
    static PATTERNS = {
        common: [
            { regex: /otp/i, weight: 1.0 },
            { regex: /code/i, weight: 0.9 },
            { regex: /token/i, weight: 0.8 },
            { regex: /verification/i, weight: 0.9 },
            { regex: /auth/i, weight: 0.7 },
            { regex: /secure/i, weight: 0.6 },
        ],
        attributes: [
            { attr: "autocomplete", value: "one-time-code", weight: 1.0 },
            { attr: "autocomplete", value: "otp", weight: 1.0 },
            { attr: "maxlength", value: /^[4-8]$/, weight: 0.9 },
            { attr: "pattern", value: /[0-9]{4,8}/, weight: 0.8 },
        ],
        placeholders: [
            { regex: /enter.*otp/i, weight: 1.0 },
            { regex: /enter.*code/i, weight: 0.9 },
            { regex: /verification code/i, weight: 0.9 },
            { regex: /6-digit/i, weight: 0.8 },
            { regex: /4-digit/i, weight: 0.8 },
        ],
        className: [
            { regex: /otp/i, weight: 1.0 },
            { regex: /code/i, weight: 0.9 },
            { regex: /verification/i, weight: 0.9 },
            { regex: /token/i, weight: 0.8 },
            { regex: /auth/i, weight: 0.7 },
        ],
        id: [
            { regex: /otp/i, weight: 1.0 },
            { regex: /code/i, weight: 0.9 },
            { regex: /verification/i, weight: 0.9 },
            { regex: /token/i, weight: 0.8 },
        ],
    };

    // Detect OTP fields with confidence scoring
    detectOTPFields(container = document) {
        const inputs = container.querySelectorAll(
            'input[type="text"], input[type="tel"], input[type="number"], input[type="password"]',
        );
        const results = [];

        inputs.forEach((input) => {
            const score = this.calculateConfidence(input);
            if (score > this.confidenceThreshold) {
                results.push({
                    element: input,
                    score: score,
                    type: this.determineType(input),
                    maxLength: input.maxLength || 0,
                    placeholder: input.placeholder || "",
                    name: input.name || "",
                    id: input.id || "",
                    className: input.className || "",
                });
            }
        });

        return results.sort((a, b) => b.score - a.score);
    }

    // Calculate confidence score for an input
    calculateConfidence(input) {
        let score = 0;
        let factors = 0;

        // Check attributes
        if (input.autocomplete === "one-time-code") {
            score += 1.0;
            factors++;
        }

        if (input.autocomplete === "otp") {
            score += 0.9;
            factors++;
        }

        // Check maxlength
        if (input.maxLength >= 4 && input.maxLength <= 8) {
            score += 0.8;
            factors++;
        }

        // Check placeholder
        for (const pattern of OTPDetector.PATTERNS.placeholders) {
            if (pattern.regex.test(input.placeholder)) {
                score += pattern.weight;
                factors++;
                break;
            }
        }

        // Check name attribute
        for (const pattern of OTPDetector.PATTERNS.common) {
            if (pattern.regex.test(input.name)) {
                score += pattern.weight;
                factors++;
                break;
            }
        }

        // Check id attribute
        for (const pattern of OTPDetector.PATTERNS.id) {
            if (pattern.regex.test(input.id)) {
                score += pattern.weight;
                factors++;
                break;
            }
        }

        // Check className
        for (const pattern of OTPDetector.PATTERNS.className) {
            if (pattern.regex.test(input.className)) {
                score += pattern.weight;
                factors++;
                break;
            }
        }

        // Normalize score
        return factors > 0 ? score / factors : 0;
    }

    // Determine OTP type based on input characteristics
    determineType(input) {
        if (input.maxLength === 4) return "4-digit";
        if (input.maxLength === 6) return "6-digit";
        if (input.maxLength === 8) return "8-digit";
        if (input.type === "password") return "alphanumeric";
        return "numeric";
    }

    // Auto-fill with enhanced detection
    autoFill(otp, container = document) {
        const fields = this.detectOTPFields(container);
        let filled = 0;

        fields.forEach((field) => {
            const input = field.element;
            if (input && !input.disabled && !input.readOnly) {
                // Simulate human-like typing
                this.simulateTyping(input, otp);
                filled++;
            }
        });

        return filled;
    }

    // Simulate human-like typing for better compatibility
    simulateTyping(input, text) {
        // Clear existing value
        input.value = "";
        input.focus();

        // Type each character with realistic delay
        for (let i = 0; i < text.length; i++) {
            setTimeout(
                () => {
                    input.value += text[i];
                    // Trigger events for different frameworks
                    ["input", "change", "keyup", "keydown"].forEach((eventType) => {
                        const event = new Event(eventType, { bubbles: true });
                        input.dispatchEvent(event);
                    });
                },
                50 + Math.random() * 100,
            );
        }

        // Final event triggers
        setTimeout(
            () => {
                input.dispatchEvent(new Event("blur", { bubbles: true }));
                input.dispatchEvent(new Event("focusout", { bubbles: true }));
            },
            text.length * 150 + 200,
        );
    }

    // Learn from user interactions
    learn(element, isOTP) {
        const features = this.extractFeatures(element);
        this.learnedPatterns.push({
            features,
            isOTP,
            timestamp: Date.now(),
            confidence: isOTP ? 1.0 : 0.0,
        });

        // Update confidence threshold based on learning
        if (this.learnedPatterns.length > 10) {
            this.updateThreshold();
        }
    }

    extractFeatures(element) {
        return {
            type: element.type,
            maxLength: element.maxLength,
            placeholder: element.placeholder,
            name: element.name,
            id: element.id,
            className: element.className,
            autocomplete: element.autocomplete,
            pattern: element.pattern,
        };
    }

    updateThreshold() {
        // Dynamically adjust threshold based on learned patterns
        const recent = this.learnedPatterns.slice(-20);
        const positives = recent.filter((p) => p.isOTP);
        const confidence = positives.length / recent.length;
        this.confidenceThreshold = Math.max(0.5, Math.min(0.9, confidence * 0.8));
    }
}

export const otpDetector = new OTPDetector();