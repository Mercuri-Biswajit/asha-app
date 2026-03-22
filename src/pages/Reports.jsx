import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Download, TrendingUp, Users, Baby, Calendar } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import * as XLSX from 'xlsx';
import { format, startOfMonth, endOfMonth } from 'date-fns';

const Reports = () => {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pregnantWomen: 0,
    newborns: 0,
    children: 0,
    ancVisits: 0,
    hbncVisits: 0,
    immunizations: 0
  });

  useEffect(() => {
    loadStatistics();
  }, [currentUser]);

  const loadStatistics = async () => {
    try {
      // Count pregnant women
      const pregnantQuery = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'pregnant_woman')
      );
      const pregnantSnapshot = await getDocs(pregnantQuery);

      // Count all children
      const childrenQuery = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'child')
      );
      const childrenSnapshot = await getDocs(childrenQuery);

      // Count ANC visits
      const ancQuery = query(
        collection(db, 'anc_visits'),
        where('user_id', '==', currentUser.uid)
      );
      const ancSnapshot = await getDocs(ancQuery);

      // Count HBNC visits
      const hbncQuery = query(
        collection(db, 'hbnc_visits'),
        where('user_id', '==', currentUser.uid)
      );
      const hbncSnapshot = await getDocs(hbncQuery);

      // Count immunizations
      const immunizationQuery = query(
        collection(db, 'immunizations'),
        where('user_id', '==', currentUser.uid)
      );
      const immunizationSnapshot = await getDocs(immunizationQuery);

      setStats({
        pregnantWomen: pregnantSnapshot.size,
        newborns: childrenSnapshot.docs.filter(doc => {
          const birthDate = new Date(doc.data().birth_date);
          const daysSinceBirth = Math.floor((new Date() - birthDate) / (1000 * 60 * 60 * 24));
          return daysSinceBirth <= 42;
        }).length,
        children: childrenSnapshot.size,
        ancVisits: ancSnapshot.size,
        hbncVisits: hbncSnapshot.size,
        immunizations: immunizationSnapshot.size
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async (reportType) => {
    try {
      let data = [];
      let fileName = '';

      if (reportType === 'pregnant-women') {
        const q = query(
          collection(db, 'beneficiaries'),
          where('user_id', '==', currentUser.uid),
          where('type', '==', 'pregnant_woman')
        );
        const snapshot = await getDocs(q);
        data = snapshot.docs.map(doc => {
          const d = doc.data();
          return {
            'Name': d.name,
            'Age': d.age,
            'Phone': d.phone || '',
            'LMP': d.lmp || '',
            'EDD': d.edd || '',
            'Gravida': d.gravida || '',
            'Para': d.para || '',
            'High Risk': d.high_risk ? 'Yes' : 'No',
            'Address': d.address || ''
          };
        });
        fileName = `Pregnant_Women_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      } else if (reportType === 'newborns') {
        const q = query(
          collection(db, 'beneficiaries'),
          where('user_id', '==', currentUser.uid),
          where('type', '==', 'child')
        );
        const snapshot = await getDocs(q);
        data = snapshot.docs.map(doc => {
          const d = doc.data();
          return {
            'Name': d.name,
            'Gender': d.gender,
            'Date of Birth': d.birth_date || '',
            'Birth Weight (kg)': d.birth_weight || '',
            'Place of Birth': d.place_of_birth || ''
          };
        });
        fileName = `Children_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      } else if (reportType === 'anc-visits') {
        const q = query(
          collection(db, 'anc_visits'),
          where('user_id', '==', currentUser.uid)
        );
        const snapshot = await getDocs(q);
        data = snapshot.docs.map(doc => {
          const d = doc.data();
          return {
            'Visit Date': d.actual_date || d.scheduled_date,
            'ANC Number': d.anc_number,
            'Gestational Weeks': d.gestational_weeks,
            'Weight (kg)': d.weight || '',
            'BP': `${d.bp_systolic || ''}/${d.bp_diastolic || ''}`,
            'Hemoglobin': d.hemoglobin || '',
            'TT Injection': d.tt_injection || '',
            'IFA Tablets': d.ifa_tablets_given || '',
            'High Risk': d.high_risk_flag ? 'Yes' : 'No'
          };
        });
        fileName = `ANC_Visits_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      }

      if (data.length === 0) {
        alert('No data available to export');
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export data');
    }
  };

  if (loading) return <Loading fullScreen />;

  const reportCards = [
    {
      title: 'Pregnant Women Report',
      description: 'Export all registered pregnant women with ANC details',
      icon: Users,
      color: 'bg-blue-500',
      count: stats.pregnantWomen,
      action: () => exportToExcel('pregnant-women')
    },
    {
      title: 'Children Report',
      description: 'Export all children with birth details',
      icon: Baby,
      color: 'bg-pink-500',
      count: stats.children,
      action: () => exportToExcel('newborns')
    },
    {
      title: 'ANC Visits Report',
      description: 'Export all ANC visit records',
      icon: Calendar,
      color: 'bg-green-500',
      count: stats.ancVisits,
      action: () => exportToExcel('anc-visits')
    },
    {
      title: 'Monthly Summary',
      description: 'Comprehensive monthly performance report',
      icon: TrendingUp,
      color: 'bg-purple-500',
      count: 'Generate',
      action: () => alert('Monthly summary generation coming soon!')
    }
  ];

  return (
    <div className="container py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
        <p className="text-gray-600">Export data and view performance statistics</p>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <Card className="text-center">
          <p className="text-gray-600 text-sm mb-1">Pregnant Women</p>
          <p className="text-3xl font-bold text-blue-600">{stats.pregnantWomen}</p>
        </Card>
        <Card className="text-center">
          <p className="text-gray-600 text-sm mb-1">Newborns</p>
          <p className="text-3xl font-bold text-pink-600">{stats.newborns}</p>
        </Card>
        <Card className="text-center">
          <p className="text-gray-600 text-sm mb-1">Total Children</p>
          <p className="text-3xl font-bold text-purple-600">{stats.children}</p>
        </Card>
        <Card className="text-center">
          <p className="text-gray-600 text-sm mb-1">ANC Visits</p>
          <p className="text-3xl font-bold text-green-600">{stats.ancVisits}</p>
        </Card>
        <Card className="text-center">
          <p className="text-gray-600 text-sm mb-1">HBNC Visits</p>
          <p className="text-3xl font-bold text-orange-600">{stats.hbncVisits}</p>
        </Card>
        <Card className="text-center">
          <p className="text-gray-600 text-sm mb-1">Immunizations</p>
          <p className="text-3xl font-bold text-indigo-600">{stats.immunizations}</p>
        </Card>
      </div>

      {/* Export Options */}
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Export Reports</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportCards.map((report, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className={`${report.color} p-4 rounded-xl text-white`}>
                <report.icon size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{report.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{report.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900">{report.count}</span>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Download size={16} />}
                    onClick={report.action}
                  >
                    Export Excel
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Worker Info */}
      <Card className="mt-8 bg-green-50 border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">ASHA Worker Information</h3>
            <p className="text-gray-600">Name: {userProfile?.name}</p>
            <p className="text-gray-600">Area: {userProfile?.area_assigned}</p>
            <p className="text-gray-600">Phone: {userProfile?.phone}</p>
          </div>
          <FileText size={48} className="text-green-600" />
        </div>
      </Card>
    </div>
  );
};

export default Reports;
