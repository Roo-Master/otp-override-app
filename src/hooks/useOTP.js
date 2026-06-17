import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { otpGenerator } from "../utils/otpGenerator";
import { MAX_DISPLAY_OTPS } from "../utils/constants";

const useOTP = () => {
  const [currentOTPs, setCurrentOTPs] = useState([]);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const generateOTPs = useCallback((length, count) => {
    setIsLoading(true);

    try {
      const newOTPs = otpGenerator.generateMultipleOTP(count, length);

      // Update current display
      setCurrentOTPs((prev) => {
        const updated = [...newOTPs, ...prev].slice(0, MAX_DISPLAY_OTPS);
        return updated;
      });

      // Add to history
      otpGenerator.addToHistory(newOTPs);
      setHistory(otpGenerator.getHistory());

      toast.success(`Generated ${count} OTP(s) successfully!`);
    } catch (error) {
      toast.error("Failed to generate OTPs");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsUsed = useCallback((id) => {
    const updatedOTP = otpGenerator.markAsUsed(id);
    if (updatedOTP) {
      // Update current display
      setCurrentOTPs((prev) =>
        prev.map((otp) => (otp.id === id ? { ...otp, isUsed: true } : otp)),
      );

      // Update history
      setHistory(otpGenerator.getHistory());
      toast.success("OTP marked as used");
    }
  }, []);

  const clearAll = useCallback(() => {
    setCurrentOTPs([]);
    toast.success("All OTPs cleared");
  }, []);

  const clearHistory = useCallback(() => {
    otpGenerator.clearHistory();
    setHistory([]);
    toast.success("History cleared");
  }, []);

  const copyOTP = useCallback((otp) => {
    navigator.clipboard
      .writeText(otp)
      .then(() => {
        toast.success("OTP copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy OTP");
      });
  }, []);

  return {
    currentOTPs,
    history,
    isLoading,
    generateOTPs,
    markAsUsed,
    clearAll,
    clearHistory,
    copyOTP,
  };
};

export default useOTP;
