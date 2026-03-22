import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Baby, Syringe, Calendar, AlertCircle } from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Loading from '../components/common/Loading';
import { differenceInMonths, format } from 'date-fns';

const ChildrenList = () => {
  const { currentUser } = useAuth();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChildren();
  }, [currentUser]);

  const loadChildren = async () => {
    try {
      const q = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'child')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setChildren(data);
    } catch (error) {
      console.error('Error loading children:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAgeGroup = (birthDate) => {
    const months = differenceInMonths(new Date(), new Date(birthDate));
    if (months < 1) return '0-1 Month';
    if (months < 12) return '1-12 Months';
    if (months < 24) return '1-2 Years';
    if (months < 60) return '2-5 Years';
    return '5+ Years';
  };

  const groupedChildren = {
    '0-1 Month': [],
    '1-12 Months': [],
    '1-2 Years': [],
    '2-5 Years': []
  };

  children.forEach(child => {
    const ageGroup = calculateAgeGroup(child.birth_date);
    if (groupedChildren[ageGroup]) {
      groupedChildren[ageGroup].push(child);
    }
  });

  if (loading) return <Loading fullScreen />;

  return (
    <div className="container py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Children Immunization</h1>
        <p className="text-gray-600">Track immunization schedule for children 0-5 years</p>
      </div>

      {children.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Baby className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No children registered</h3>
            <p className="text-gray-600">Children will appear here for immunization tracking</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedChildren).map(([ageGroup, childrenInGroup]) => (
            childrenInGroup.length > 0 && (
              <div key={ageGroup}>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {ageGroup} ({childrenInGroup.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {childrenInGroup.map(child => (
                    <Card key={child.id} className="hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{child.name}</h3>
                          <p className="text-sm text-gray-500">
                            {differenceInMonths(new Date(), new Date(child.birth_date))} months old
                          </p>
                        </div>
                        <Badge variant="info">{child.gender === 'male' ? 'M' : 'F'}</Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar size={16} className="mr-2" />
                          <span>DOB: {format(new Date(child.birth_date), 'dd MMM yyyy')}</span>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <p className="text-xs text-gray-600 mb-1">Immunization Status</p>
                          <p className="font-semibold text-blue-700">View Schedule</p>
                        </div>
                      </div>

                      <button className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
                        <Syringe size={16} />
                        <span>Manage Vaccines</span>
                      </button>
                    </Card>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
};

const Children = () => {
  return (
    <Routes>
      <Route index element={<ChildrenList />} />
    </Routes>
  );
};

export default Children;
