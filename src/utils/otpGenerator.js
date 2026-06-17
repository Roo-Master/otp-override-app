export class OTPGenerator {
    constructor() {
        this.otpHistory = [];
        this.MAX_HISTORY = 50;
    }

    generateOTP(length = 6) {
        if (length !== 4 && length !== 6) {
            throw new Error('OTP length must be either 4 or 6 digits');
        }

        // Using crypto for secure generation
        const digits = '0123456789';
        let otp = '';
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);

        for (let i = 0; i < length; i++) {
            otp += digits[array[i] % 10];
        }

        return otp;
    }

    generateMultipleOTP(count = 1, length = 6) {
        const otps = [];
        const now = Date.now();
        for (let i = 0; i < count; i++) {
            otps.push({
                id: now + i,
                otp: this.generateOTP(length),
                length: length,
                timestamp: new Date().toLocaleString(),
                isUsed: false
            });
        }
        return otps;
    }

    addToHistory(otpData) {
        if (Array.isArray(otpData)) {
            this.otpHistory = [...otpData, ...this.otpHistory].slice(0, this.MAX_HISTORY);
        } else {
            this.otpHistory.unshift(otpData);
            if (this.otpHistory.length > this.MAX_HISTORY) {
                this.otpHistory.pop();
            }
        }
    }

    markAsUsed(id) {
        const otp = this.otpHistory.find(item => item.id === id);
        if (otp) {
            otp.isUsed = true;
        }
        return otp;
    }

    clearHistory() {
        this.otpHistory = [];
    }

    getHistory() {
        return this.otpHistory;
    }
}

export const otpGenerator = new OTPGenerator();