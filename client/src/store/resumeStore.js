import { create } from 'zustand';
import api from '../services/api';

const useResumeStore = create((set, get) => ({
    resumes: [],
    currentResume: null,
    isLoading: false,
    error: null,

    fetchResumes: async () => {
        set({ isLoading: true });
        try {
            const { data } = await api.get('/resumes');
            set({ resumes: data.data.resumes, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message, isLoading: false });
        }
    },

    fetchResume: async (id) => {
        set({ isLoading: true });
        try {
            const { data } = await api.get(`/resumes/${id}`);
            set({ currentResume: data.data.resume, isLoading: false });
            return data.data.resume;
        } catch (error) {
            set({ error: error.response?.data?.message, isLoading: false });
            throw error;
        }
    },

    createResume: async (resumeData) => {
        try {
            const { data } = await api.post('/resumes', resumeData);
            set({ resumes: [data.data.resume, ...get().resumes] });
            return data.data.resume;
        } catch (error) {
            throw error;
        }
    },

    updateResume: async (id, updates) => {
        try {
            const { data } = await api.put(`/resumes/${id}`, updates);
            set({
                currentResume: data.data.resume,
                resumes: get().resumes.map((r) => (r._id === id ? data.data.resume : r)),
            });
            return data.data.resume;
        } catch (error) {
            throw error;
        }
    },

    deleteResume: async (id) => {
        try {
            await api.delete(`/resumes/${id}`);
            set({ resumes: get().resumes.filter((r) => r._id !== id) });
        } catch (error) {
            throw error;
        }
    },

    setCurrentResume: (resume) => set({ currentResume: resume }),
    clearError: () => set({ error: null }),
}));

export default useResumeStore;
