import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, Baby, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Badge from '../components/common/Badge';
import Loading from '../components/common/Loading';
import { format, differenceInDays, addDays } from 'date-fns';

const NewbornsList = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [newborns, setNewborns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadNewborns();
  }, [currentUser]);

  const loadNewborns = async () => {
    try {
      const fortyTwoDaysAgo = addDays(new Date(), -42).toISOString().split('T')[0];
      const q = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'child'),
        where('birth_date', '>=', fortyTwoDaysAgo)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setNewborns(data);
    } catch (error) {
      console.error('Error loading newborns:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDaysOld = (birthDate) => {
    if (!birthDate) return 0;
    return differenceInDays(new Date(), new Date(birthDate));
  };

  const getNextHBNCVisit = (birthDate) => {
    const daysOld = calculateDaysOld(birthDate);
    const visitSchedule = [1, 3, 7, 14, 21, 28, 42];
    const nextVisitDay = visitSchedule.find(day => day > daysOld);
    return nextVisitDay ? `Day ${nextVisitDay}` : 'Completed';
  };

  const filteredNewborns = newborns.filter(baby =>
    baby.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loading fullScreen />;

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Newborns (0-42 Days)</h1>
          <p className="text-gray-600">Track HBNC visits and newborn care</p>
        </div>
        <Link to="/newborns/new">
          <Button variant="primary" icon={<Plus size={18} />}>
            Register Newborn
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <Input
          placeholder="Search by baby name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={<Search size={18} />}
        />
      </div>

      {filteredNewborns.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Baby className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No newborns registered</h3>
            <p className="text-gray-600 mb-4">Register newborns to track HBNC visits</p>
            <Link to="/newborns/new">
              <Button variant="primary" icon={<Plus size={18} />}>
                Register First Newborn
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNewborns.map(baby => {
            const daysOld = calculateDaysOld(baby.birth_date);
            const nextVisit = getNextHBNCVisit(baby.birth_date);
            return (
              <Card key={baby.id} className="hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{baby.name}</h3>
                    <p className="text-sm text-gray-500">{baby.gender === 'male' ? 'Boy' : 'Girl'}</p>
                  </div>
                  <Badge variant={daysOld <= 7 ? 'danger' : 'info'}>
                    Day {daysOld}
                  </Badge>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar size={16} className="mr-2" />
                    <span>Born: {format(new Date(baby.birth_date), 'dd MMM yyyy')}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Baby size={16} className="mr-2" />
                    <span>Birth Weight: {baby.birth_weight} kg</span>
                  </div>
                  <div className="p-2 bg-green-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Next HBNC Visit</p>
                    <p className="font-semibold text-green-700">{nextVisit}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link to={`/newborns/hbnc/${baby.id}`} className="flex-1">
                    <Button variant="primary" fullWidth size="sm" icon={<Plus size={16} />}>
                      Record Visit
                    </Button>
                  </Link>
                  <Link to={`/newborns/view/${baby.id}`}>
                    <Button variant="secondary" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

const AddNewborn = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [mothers, setMothers] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    gender: '',
    birth_date: '',
    birth_weight: '',
    place_of_birth: '',
    mother_id: ''
  });

  useEffect(() => {
    loadMothers();
  }, [currentUser]);

  const loadMothers = async () => {
    try {
      const q = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'pregnant_woman')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMothers(data);
    } catch (error) {
      console.error('Error loading mothers:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const newbornData = {
        ...formData,
        user_id: currentUser.uid,
        type: 'child',
        birth_weight: parseFloat(formData.birth_weight),
        created_at: new Date().toISOString()
      };

      await addDoc(collection(db, 'beneficiaries'), newbornData);

      // Create initial HBNC schedule
      const visitDays = [1, 3, 7, 14, 21, 28, 42];
      const birthDate = new Date(formData.birth_date);

      for (const day of visitDays) {
        const scheduledDate = addDays(birthDate, day);
        await addDoc(collection(db, 'hbnc_visits'), {
          child_id: newbornData.id,
          mother_id: formData.mother_id,
          user_id: currentUser.uid,
          visit_day: day,
          scheduled_date: scheduledDate.toISOString().split('T')[0],
          status: 'pending',
          created_at: new Date().toISOString()
        });
      }

      navigate('/newborns');
    } catch (error) {
      console.error('Error adding newborn:', error);
      alert('Failed to register newborn. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Register Newborn</h1>
        <p className="text-gray-600">Add a newborn and auto-schedule HBNC visits</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Baby's Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter baby's name"
            />
            <Select
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' }
              ]}
            />
            <Input
              label="Date of Birth"
              name="birth_date"
              type="date"
              value={formData.birth_date}
              onChange={handleChange}
              required
              max={new Date().toISOString().split('T')[0]}
            />
            <Input
              label="Birth Weight (kg)"
              name="birth_weight"
              type="number"
              step="0.1"
              value={formData.birth_weight}
              onChange={handleChange}
              required
              placeholder="e.g., 2.8"
              min="0.5"
              max="6"
            />
            <Select
              label="Place of Birth"
              name="place_of_birth"
              value={formData.place_of_birth}
              onChange={handleChange}
              required
              options={[
                { value: 'home', label: 'Home' },
                { value: 'sub_center', label: 'Sub Center' },
                { value: 'phc', label: 'Primary Health Center' },
                { value: 'hospital', label: 'Hospital' }
              ]}
            />
            <Select
              label="Mother"
              name="mother_id"
              value={formData.mother_id}
              onChange={handleChange}
              options={mothers.map(mother => ({
                value: mother.id,
                label: mother.name
              }))}
              placeholder="Select mother (optional)"
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register Newborn'}
            </Button>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => navigate('/newborns')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

const Newborns = () => {
  return (
    <Routes>
      <Route index element={<NewbornsList />} />
      <Route path="new" element={<AddNewborn />} />
    </Routes>
  );
};

export default Newborns;
