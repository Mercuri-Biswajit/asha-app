import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, Calendar, Phone, MapPin, AlertCircle, Edit, Trash2, Eye } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Badge from '../components/common/Badge';
import Loading from '../components/common/Loading';
import Modal from '../components/common/Modal';
import { format, differenceInWeeks, addDays } from 'date-fns';

const PregnantWomenList = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [pregnantWomen, setPregnantWomen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');

  useEffect(() => {
    loadPregnantWomen();
  }, [currentUser]);

  const loadPregnantWomen = async () => {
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
      setPregnantWomen(data);
    } catch (error) {
      console.error('Error loading pregnant women:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateGestationalWeeks = (lmp) => {
    if (!lmp) return 0;
    return differenceInWeeks(new Date(), new Date(lmp));
  };

  const filteredWomen = pregnantWomen.filter(woman => {
    const matchesSearch = woman.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         woman.phone?.includes(searchTerm);
    const matchesRisk = filterRisk === 'all' || 
                       (filterRisk === 'high' && woman.high_risk) ||
                       (filterRisk === 'normal' && !woman.high_risk);
    return matchesSearch && matchesRisk;
  });

  if (loading) return <Loading fullScreen />;

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pregnant Women</h1>
          <p className="text-gray-600">Manage ANC tracking and pregnancy care</p>
        </div>
        <Link to="/pregnant-women/new">
          <Button variant="primary" icon={<Plus size={18} />}>
            Add Pregnant Woman
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <Input
            placeholder="Search by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={<Search size={18} />}
          />
        </div>
        <Select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value)}
          options={[
            { value: 'all', label: 'All Pregnancies' },
            { value: 'high', label: 'High Risk Only' },
            { value: 'normal', label: 'Normal Risk' }
          ]}
        />
      </div>

      {filteredWomen.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <AlertCircle className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No pregnant women found</h3>
            <p className="text-gray-600 mb-4">Start by adding a pregnant woman to track ANC visits</p>
            <Link to="/pregnant-women/new">
              <Button variant="primary" icon={<Plus size={18} />}>
                Add First Pregnant Woman
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWomen.map(woman => {
            const weeks = calculateGestationalWeeks(woman.lmp);
            return (
              <Card key={woman.id} className="hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{woman.name}</h3>
                    <p className="text-sm text-gray-500">Age: {woman.age} years</p>
                  </div>
                  {woman.high_risk && (
                    <Badge variant="danger">High Risk</Badge>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar size={16} className="mr-2" />
                    <span>Week {weeks} | EDD: {woman.edd ? format(new Date(woman.edd), 'dd MMM yyyy') : 'N/A'}</span>
                  </div>
                  {woman.phone && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone size={16} className="mr-2" />
                      <span>{woman.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin size={16} className="mr-2" />
                    <span className="truncate">{woman.address || 'Address not provided'}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link to={`/pregnant-women/view/${woman.id}`} className="flex-1">
                    <Button variant="secondary" fullWidth size="sm" icon={<Eye size={16} />}>
                      View Details
                    </Button>
                  </Link>
                  <Link to={`/pregnant-women/anc/${woman.id}`}>
                    <Button variant="primary" size="sm" icon={<Plus size={16} />}>
                      ANC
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

const AddPregnantWoman = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    phone: '',
    address: '',
    aadhar_number: '',
    lmp: '',
    gravida: '',
    para: '',
    high_risk: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const calculateEDD = (lmp) => {
    if (!lmp) return '';
    const lmpDate = new Date(lmp);
    const edd = addDays(lmpDate, 280); // 40 weeks
    return edd.toISOString().split('T')[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const edd = calculateEDD(formData.lmp);
      const weeks = differenceInWeeks(new Date(), new Date(formData.lmp));

      await addDoc(collection(db, 'beneficiaries'), {
        ...formData,
        user_id: currentUser.uid,
        type: 'pregnant_woman',
        edd: edd,
        current_gestational_weeks: weeks,
        age: parseInt(formData.age),
        gravida: parseInt(formData.gravida),
        para: parseInt(formData.para),
        created_at: new Date().toISOString()
      });

      navigate('/pregnant-women');
    } catch (error) {
      console.error('Error adding pregnant woman:', error);
      alert('Failed to add pregnant woman. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Add Pregnant Woman</h1>
        <p className="text-gray-600">Register a new pregnant woman for ANC tracking</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter full name"
            />
            <Input
              label="Age"
              name="age"
              type="number"
              value={formData.age}
              onChange={handleChange}
              required
              min="15"
              max="50"
              placeholder="Age in years"
            />
            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="10-digit mobile number"
            />
            <Input
              label="Aadhar Number"
              name="aadhar_number"
              value={formData.aadhar_number}
              onChange={handleChange}
              placeholder="XXXX-XXXX-XXXX"
            />
            <Input
              label="Last Menstrual Period (LMP)"
              name="lmp"
              type="date"
              value={formData.lmp}
              onChange={handleChange}
              required
              max={new Date().toISOString().split('T')[0]}
            />
            <Input
              label="Expected Delivery Date (EDD)"
              type="date"
              value={calculateEDD(formData.lmp)}
              disabled
              helpText="Auto-calculated from LMP"
            />
            <Input
              label="Gravida (Total Pregnancies)"
              name="gravida"
              type="number"
              value={formData.gravida}
              onChange={handleChange}
              required
              min="1"
              placeholder="1, 2, 3..."
            />
            <Input
              label="Para (Live Births)"
              name="para"
              type="number"
              value={formData.para}
              onChange={handleChange}
              required
              min="0"
              placeholder="0, 1, 2..."
            />
          </div>

          <Input
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Full address with village/ward"
          />

          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="high_risk"
              name="high_risk"
              checked={formData.high_risk}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <label htmlFor="high_risk" className="ml-2 text-sm font-medium text-gray-700">
              Mark as High Risk Pregnancy
            </label>
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Pregnant Woman'}
            </Button>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => navigate('/pregnant-women')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

const PregnantWomen = () => {
  return (
    <Routes>
      <Route index element={<PregnantWomenList />} />
      <Route path="new" element={<AddPregnantWoman />} />
      {/* Additional routes for view, edit, ANC visits can be added here */}
    </Routes>
  );
};

export default PregnantWomen;
