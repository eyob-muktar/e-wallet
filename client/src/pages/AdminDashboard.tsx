import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type {
  DashboardStats,
  PaginatedResponse,
  Transaction,
  User,
  TransactionStatus,
  TransactionType,
} from '../types';
import { api } from '../utils/api';
import { toast } from 'sonner';
import { Toaster } from '../components/ui/sonner';
import {
  LayoutDashboard,
  Users,
  LogOut,
  CheckCircle,
  XCircle,
  Filter,
  Wallet,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users'>(
    'dashboard'
  );

  // Dashboard State
  const [requests, setRequests] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    pendingDeposits: 0,
    pendingWithdrawals: 0,
  });

  // Filter State
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'ALL'>(
    'ALL'
  );
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'ALL'>('ALL');

  // Users State
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<{
    id: number;
    action: 'APPROVE' | 'REJECT';
  } | null>(null);
  const [remark, setRemark] = useState('');

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchRequests();
    } else if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab, statusFilter, typeFilter]);

  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') {
        params.append('status', statusFilter);
      }
      if (typeFilter !== 'ALL') {
        params.append('type', typeFilter);
      }

      const res = await api.get<{
        transactions: Transaction[];
        stats: DashboardStats;
      }>(`/admin/transactions?${params.toString()}`);
      setRequests(res.data.transactions);
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get<PaginatedResponse<User>>('/admin/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const openProcessDialog = (id: number, action: 'APPROVE' | 'REJECT') => {
    setSelectedTransaction({ id, action });
    setRemark('');
    setDialogOpen(true);
  };

  const handleProcess = async () => {
    if (!selectedTransaction) return;

    try {
      await api.patch(`/admin/transactions/${selectedTransaction.id}`, {
        action: selectedTransaction.action,
        remark: remark.trim() || undefined,
      });
      toast(`Request ${selectedTransaction.action}ED successfully`, {
        position: 'top-center',
      });
      setDialogOpen(false);
      setSelectedTransaction(null);
      setRemark('');
      fetchRequests(); // Refresh
    } catch (err: any) {
      console.log({ err });
      toast.error(err.response?.data?.message || 'Error processing request', {
        position: 'top-center',
      });
    }
  };

  const handleCancel = () => {
    setDialogOpen(false);
    setSelectedTransaction(null);
    setRemark('');
  };

  const getTableTitle = () => {
    const hasStatusFilter = statusFilter !== 'ALL';
    const hasTypeFilter = typeFilter !== 'ALL';

    if (!hasStatusFilter && !hasTypeFilter) {
      return 'Transaction Requests';
    }

    const statusText = hasStatusFilter
      ? statusFilter.charAt(0) + statusFilter.slice(1).toLowerCase()
      : '';
    const typeText = hasTypeFilter
      ? typeFilter.charAt(0) + typeFilter.slice(1).toLowerCase()
      : '';

    if (hasStatusFilter && hasTypeFilter) {
      return `${statusText} ${typeText} Requests`;
    } else if (hasStatusFilter) {
      return `${statusText} Requests`;
    } else {
      return `${typeText} Requests`;
    }
  };

  return (
    <div className='min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50'>
      <Toaster />

      {/* Header */}
      <div className='bg-white shadow-sm border-b border-gray-100'>
        <div className='max-w-7xl mx-auto px-6 py-4'>
          <div className='flex justify-between items-center'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-linear-to-br from-blue-600 to-purple-600 rounded-xl'>
                <Wallet
                  size={24}
                  className='text-white'
                />
              </div>
              <div>
                <h1 className='text-xl font-bold text-gray-800'>
                  E-Wallet Admin
                </h1>
                <p className='text-sm text-gray-500'>Management Dashboard</p>
              </div>
            </div>
            <button
              onClick={logout}
              className='flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors'
            >
              <LogOut size={18} />
              <span className='font-medium'>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className='bg-white border-b border-gray-100'>
        <div className='max-w-7xl mx-auto px-6'>
          <div className='flex gap-1'>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${
                activeTab === 'dashboard'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${
                activeTab === 'users'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <Users size={20} />
              <span>Users</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className='max-w-7xl mx-auto px-6 py-8'>
        {activeTab === 'dashboard' ? (
          <div className='animate-in fade-in duration-500'>
            {/* Stats Section */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-8'>
              <div className='bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden'>
                <div className='absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16'></div>
                <div className='relative z-10'>
                  <div className='flex items-center gap-2 mb-2'>
                    <TrendingDown
                      size={20}
                      className='text-green-100'
                    />
                    <h3 className='text-green-100 font-medium'>
                      Pending Deposits
                    </h3>
                  </div>
                  <p className='text-5xl font-bold'>{stats.pendingDeposits}</p>
                  <p className='text-green-100 text-sm mt-2'>
                    Awaiting approval
                  </p>
                </div>
              </div>
              <div className='bg-linear-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden'>
                <div className='absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16'></div>
                <div className='relative z-10'>
                  <div className='flex items-center gap-2 mb-2'>
                    <TrendingUp
                      size={20}
                      className='text-blue-100'
                    />
                    <h3 className='text-blue-100 font-medium'>
                      Pending Withdrawals
                    </h3>
                  </div>
                  <p className='text-5xl font-bold'>
                    {stats.pendingWithdrawals}
                  </p>
                  <p className='text-blue-100 text-sm mt-2'>
                    Awaiting approval
                  </p>
                </div>
              </div>
            </div>

            {/* Filters Section */}
            <div className='bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-6'>
              <div className='flex flex-wrap items-center gap-4'>
                <div className='flex items-center gap-2'>
                  <div className='p-2 bg-blue-50 rounded-lg'>
                    <Filter
                      size={18}
                      className='text-blue-600'
                    />
                  </div>
                  <span className='text-sm font-semibold text-gray-700'>
                    Filter Transactions
                  </span>
                </div>

                <div className='flex items-center gap-2'>
                  <label
                    htmlFor='status-filter'
                    className='text-sm font-medium text-gray-600'
                  >
                    Status:
                  </label>
                  <select
                    id='status-filter'
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as TransactionStatus | 'ALL'
                      )
                    }
                    className='px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'
                  >
                    <option value='ALL'>All Statuses</option>
                    <option value='PENDING'>Pending</option>
                    <option value='APPROVED'>Approved</option>
                    <option value='REJECTED'>Rejected</option>
                  </select>
                </div>

                <div className='flex items-center gap-2'>
                  <label
                    htmlFor='type-filter'
                    className='text-sm font-medium text-gray-600'
                  >
                    Type:
                  </label>
                  <select
                    id='type-filter'
                    value={typeFilter}
                    onChange={(e) =>
                      setTypeFilter(e.target.value as TransactionType | 'ALL')
                    }
                    className='px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'
                  >
                    <option value='ALL'>All Types</option>
                    <option value='DEPOSIT'>Deposit</option>
                    <option value='WITHDRAWAL'>Withdrawal</option>
                  </select>
                </div>

                {(statusFilter !== 'ALL' || typeFilter !== 'ALL') && (
                  <button
                    onClick={() => {
                      setStatusFilter('ALL');
                      setTypeFilter('ALL');
                    }}
                    className='ml-auto px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>

            {/* Requests Table */}
            <div className='bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden'>
              <div className='p-6 border-b border-gray-100 bg-linear-to-r from-gray-50 to-white'>
                <h3 className='text-xl font-bold text-gray-800'>
                  {getTableTitle()}
                </h3>
              </div>
              <div className='overflow-x-auto'>
                <table className='w-full text-left'>
                  <thead className='bg-gray-50'>
                    <tr>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        User
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Type
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Amount
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Details
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Status
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100'>
                    {requests.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className='p-8 text-center text-gray-500'
                        >
                          No pending requests found
                        </td>
                      </tr>
                    ) : (
                      requests.map((req) => (
                        <tr
                          key={req.id}
                          className='hover:bg-gray-50 transition-colors'
                        >
                          <td className='p-4'>
                            <div className='font-medium text-gray-900'>
                              {req.user?.name}
                            </div>
                            <div className='text-sm text-gray-500'>
                              {req.user?.email}
                            </div>
                          </td>
                          <td className='p-4'>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                req.type === 'DEPOSIT'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {req.type}
                            </span>
                          </td>
                          <td className='p-4 font-medium'>
                            {req.amount.toLocaleString()} ETB
                          </td>
                          <td className='p-4 text-sm text-gray-600'>
                            {req.type === 'DEPOSIT'
                              ? `Ref: ${req.referenceNumber || 'N/A'}`
                              : `Acct: ${req.accountNumber || 'N/A'}`}
                          </td>
                          <td className='p-4'>
                            <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800'>
                              {req.status}
                            </span>
                          </td>
                          <td className='p-4'>
                            {req.status === 'PENDING' && (
                              <div className='flex space-x-2'>
                                <button
                                  onClick={() =>
                                    openProcessDialog(req.id, 'APPROVE')
                                  }
                                  className='p-1 text-green-600 hover:bg-green-50 rounded transition-colors'
                                  title='Approve'
                                >
                                  <CheckCircle size={20} />
                                </button>
                                <button
                                  onClick={() =>
                                    openProcessDialog(req.id, 'REJECT')
                                  }
                                  className='p-1 text-red-600 hover:bg-red-50 rounded transition-colors'
                                  title='Reject'
                                >
                                  <XCircle size={20} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className='animate-in fade-in duration-500'>
            <div className='bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden'>
              <div className='p-6 border-b border-gray-100 bg-linear-to-r from-gray-50 to-white'>
                <h3 className='text-xl font-bold text-gray-800'>
                  User Management
                </h3>
                <p className='text-sm text-gray-500 mt-1'>
                  View and manage all registered users
                </p>
              </div>
              <div className='overflow-x-auto'>
                <table className='w-full text-left'>
                  <thead className='bg-gray-50'>
                    <tr>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        ID
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Name
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Email
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Role
                      </th>
                      <th className='p-4 text-sm font-semibold text-gray-600'>
                        Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100'>
                    {loading ? (
                      <tr>
                        <td
                          colSpan={5}
                          className='p-8 text-center text-gray-500'
                        >
                          Loading users...
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className='p-8 text-center text-gray-500'
                        >
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr
                          key={user.id}
                          className='hover:bg-gray-50 transition-colors'
                        >
                          <td className='p-4 text-gray-500'>#{user.id}</td>
                          <td className='p-4 font-medium text-gray-900'>
                            {user.name}
                          </td>
                          <td className='p-4 text-gray-600'>{user.email}</td>
                          <td className='p-4'>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                user.role === 'ADMIN'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className='p-4 font-medium text-gray-900'>
                            {user.balance?.toLocaleString() ?? 0} ETB
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Process Transaction Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedTransaction?.action === 'APPROVE' ? 'Approve' : 'Reject'}{' '}
              Transaction
            </DialogTitle>
            <DialogDescription>
              {selectedTransaction?.action === 'APPROVE'
                ? 'You are about to approve this transaction. You can add an optional remark below.'
                : 'You are about to reject this transaction. You can add an optional remark below.'}
            </DialogDescription>
          </DialogHeader>
          <div className='py-4'>
            <label
              htmlFor='remark'
              className='block text-sm font-medium text-gray-700 mb-2'
            >
              Remark (optional)
            </label>
            <textarea
              id='remark'
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder='Add a remark...'
              className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
              rows={3}
            />
          </div>
          <DialogFooter>
            <button
              onClick={handleCancel}
              className='px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors'
            >
              Cancel
            </button>
            <button
              onClick={handleProcess}
              className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                selectedTransaction?.action === 'APPROVE'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {selectedTransaction?.action === 'APPROVE' ? 'Approve' : 'Reject'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
