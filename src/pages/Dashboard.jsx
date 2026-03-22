import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { 
  Users, Baby, Syringe, AlertCircle, 
  Calendar, TrendingUp, CheckCircle, Clock 
} from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Loading from '../components/common/Loading';
import { format, isToday, isPast, addDays } from 'date-fns';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalPregnantWomen: 0,
    totalNewborns: 0,
    todayANC: 0,
    todayHBNC: 0,
    overdueVisits: 0
  });
  const [todayTasks, setTodayTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadDashboardData();
    }
  }, [currentUser]);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Get pregnant women count
      const pregnantQuery = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'pregnant_woman')
      );
      const pregnantSnapshot = await getDocs(pregnantQuery);
      
      // Get newborns count (0-42 days)
      const fortyTwoDaysAgo = addDays(new Date(), -42).toISOString().split('T')[0];
      const newbornQuery = query(
        collection(db, 'beneficiaries'),
        where('user_id', '==', currentUser.uid),
        where('type', '==', 'child'),
        where('birth_date', '>=', fortyTwoDaysAgo)
      );
      const newbornSnapshot = await getDocs(newbornQuery);

      setStats({
        totalPregnantWomen: pregnantSnapshot.size,
        totalNewborns: newbornSnapshot.size,
        todayANC: 0, // Would be calculated from scheduled visits
        todayHBNC: 0,
        overdueVisits: 0
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  const statCards = [
    {
      title: 'Pregnant Women',
      value: stats.totalPregnantWomen,
      icon: Users,
      color: 'bg-blue-500',
      link: '/pregnant-women'
    },
    {
      title: 'Newborns (0-42 days)',
      value: stats.totalNewborns,
      icon: Baby,
      color: 'bg-pink-500',
      link: '/newborns'
    },
    {
      title: "Today's ANC Visits",
      value: stats.todayANC,
      icon: Calendar,
      color: 'bg-green-500',
      link: '/pregnant-women'
    },
    {
      title: 'Pending HBNC',
      value: stats.todayHBNC,
      icon: Clock,
      color: 'bg-orange-500',
      link: '/newborns'
    }
  ];

  return (
    <div className="container py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's your health tracking overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <Link key={index} to={stat.link}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-xl text-white`}>
                  <stat.icon size={24} />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Quick Actions">
          <div className="grid grid-cols-2 gap-4">
            <Link to="/pregnant-women/new" className="p-4 border-2 border-dashed border-green-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-center">
              <Users className="mx-auto mb-2 text-green-600" size={32} />
              <p className="font-medium text-gray-900">Add Pregnant Woman</p>
            </Link>
            <Link to="/newborns/new" className="p-4 border-2 border-dashed border-pink-300 rounded-xl hover:border-pink-500 hover:bg-pink-50 transition-all text-center">
              <Baby className="mx-auto mb-2 text-pink-600" size={32} />
              <p className="font-medium text-gray-900">Register Newborn</p>
            </Link>
            <Link to="/children/immunization" className="p-4 border-2 border-dashed border-blue-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-center">
              <Syringe className="mx-auto mb-2 text-blue-600" size={32} />
              <p className="font-medium text-gray-900">Log Immunization</p>
            </Link>
            <Link to="/reports" className="p-4 border-2 border-dashed border-purple-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-center">
              <TrendingUp className="mx-auto mb-2 text-purple-600" size={32} />
              <p className="font-medium text-gray-900">View Reports</p>
            </Link>
          </div>
        </Card>

        <Card title="Recent Activity">
          <div className="space-y-3">
            {todayTasks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="mx-auto mb-2 text-green-500" size={48} />
                <p>No pending tasks for today!</p>
                <p className="text-sm">Great job staying on top of things.</p>
              </div>
            ) : (
              todayTasks.map((task, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-green-600" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">{task.title}</p>
                      <p className="text-sm text-gray-500">{task.patient}</p>
                    </div>
                  </div>
                  <Badge variant={task.urgent ? 'danger' : 'info'}>
                    {task.urgent ? 'Urgent' : 'Scheduled'}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
