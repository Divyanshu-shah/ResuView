import { create } from 'zustand';
import api from '../services/api';

const useInterviewStore = create((set, get) => ({
    interviews: [],
    currentInterview: null,
    currentQuestion: 0,
    isLoading: false,
    error: null,

    fetchInterviews: async (params = {}) => {
        set({ isLoading: true });
        try {
            const { data } = await api.get('/interviews', { params });
            set({ interviews: data.data.interviews, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message, isLoading: false });
        }
    },

    createInterview: async (interviewData) => {
        try {
            const { data } = await api.post('/interviews', interviewData);
            return data.data.interview;
        } catch (error) { throw error; }
    },

    startInterview: async (id) => {
        try {
            const { data } = await api.post(`/interviews/${id}/start`);
            set({ currentInterview: data.data.interview, currentQuestion: 0 });
            return data.data.interview;
        } catch (error) { throw error; }
    },

    submitAnswer: async (id, answerData) => {
        try {
            const { data } = await api.post(`/interviews/${id}/answer`, answerData);
            set({ currentQuestion: data.data.nextQuestion || get().currentQuestion });
            return data.data;
        } catch (error) { throw error; }
    },

    completeInterview: async (id) => {
        try {
            const { data } = await api.post(`/interviews/${id}/complete`);
            set({ currentInterview: null, currentQuestion: 0 });
            return data.data;
        } catch (error) { throw error; }
    },

    getScorecard: async (id) => {
        try {
            const { data } = await api.get(`/interviews/${id}/scorecard`);
            return data.data.scorecard;
        } catch (error) { throw error; }
    },

    setCurrentQuestion: (index) => set({ currentQuestion: index }),
    clearInterview: () => set({ currentInterview: null, currentQuestion: 0 }),
    clearError: () => set({ error: null }),
}));

export default useInterviewStore;
