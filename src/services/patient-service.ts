
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy } from 'firebase/firestore';
import type { AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';

export async function saveAnalysis(analysisData: Omit<AnalyzeMedicalImageOutput, 'patient_id' | 'horodatage'>): Promise<{ patient_id: string; horodatage: string }> {
  try {
    const docRef = await addDoc(collection(db, "patients"), {
      ...analysisData,
      horodatage: serverTimestamp(),
    });
    
    const horodatage = new Date().toISOString();
    
    return {
        patient_id: docRef.id,
        horodatage: horodatage
    };
  } catch (error) {
    console.error("Error adding document: ", error);
    throw new Error("Could not save analysis to the database.");
  }
}

export async function getAnalyses() {
    try {
        const q = query(collection(db, "patients"), orderBy("horodatage", "desc"));
        const querySnapshot = await getDocs(q);
        const analyses: any[] = [];
        querySnapshot.forEach((doc) => {
            analyses.push({ id: doc.id, ...doc.data() });
        });
        return analyses;
    } catch (error) {
        console.error("Error getting documents: ", error);
        throw new Error("Could not get analyses from the database.");
    }
}
