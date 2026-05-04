import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getCVs, saveCV, deleteCV, createEmptyCV } from '../services/storage';
import { useAuth } from './AuthContext';

const CVContext = createContext();

export const useCV = () => {
    const context = useContext(CVContext);
    if (!context) {
        throw new Error('useCV must be used within a CVProvider');
    }
    return context;
};

export const CVProvider = ({ children }) => {
    const { user } = useAuth();
    const [cvList, setCvList] = useState([]);
    const [currentCV, setCurrentCV] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadCVs = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCVs();
            // Sort by lastUpdated desc
            data.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
            setCvList(data);
        } catch (error) {
            console.error('Failed to load CVs', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadCVs();
    }, [loadCVs]);

    const createNewCV = async () => {
        const newCV = await createEmptyCV();
        const savedCV = await saveCV(newCV);
        setCvList([savedCV, ...cvList]);
        setCurrentCV(savedCV);
        return savedCV;
    };

    const saveTimerRef = useRef(null);

    const updateCV = (updatedData) => {
        // Optimistic UI Update - Instant feedback, no async top-down overwriting
        const dataToUpdate = {
            ...updatedData,
            lastUpdated: new Date().toISOString()
        };

        // Update local state instantly so forms don't lose focus/cursor
        setCurrentCV(dataToUpdate);
        setCvList((prev) => prev.map((item) => (item.id === dataToUpdate.id ? dataToUpdate : item)));

        // Debounce actual storage save
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(async () => {
            try {
                // Save to DB in background
                await saveCV(dataToUpdate);
            } catch (error) {
                console.error("Failed to save CV automatically:", error);
            }
        }, 800);
    };

    const removeCV = async (id) => {
        await deleteCV(id);
        setCvList((prev) => prev.filter((item) => item.id !== id));
        if (currentCV && currentCV.id === id) {
            setCurrentCV(null);
        }
    };

    const selectCV = (id) => {
        const cv = cvList.find((item) => item.id === id);
        if (cv) setCurrentCV(cv);
    };

    return (
        <CVContext.Provider
            value={{
                cvList,
                currentCV,
                loading,
                createNewCV,
                updateCV,
                removeCV,
                selectCV,
                setCurrentCV, // Exposed for manual clearing if needed
                createEmptyCV,
            }}
        >
            {children}
        </CVContext.Provider>
    );
};
