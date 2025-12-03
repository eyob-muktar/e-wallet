import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Transaction } from '../types';
import { api } from '../utils/api';
import { Toaster } from '../components/ui/sonner';
import { toast } from 'sonner';
import {
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  LogOut,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  History,
} from 'lucide-react';

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdrawal'>(
    'deposit'
  );

  // Form States
  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<string>('');
  const [details, setDetails] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get<{
        balance: number;
        transactions: Transaction[];
      }>('/users/me');
      setBalance(res.data.balance);
      setTransactions(res.data.transactions);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = '/transaction';

    const payload = {
      amount: parseFloat(amount),
      method,
      type: activeTab.toUpperCase(),
      [activeTab === 'deposit' ? 'referenceNumber' : 'accountNumber']: details,
    };

    try {
      await api.post(endpoint, payload);
      toast.success('Request submitted! Waiting for Admin approval.', {
        position: 'top-center',
      });
      setAmount('');
      setDetails('');
      setMethod('');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error processing request', {
        position: 'top-center',
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <CheckCircle
            size={16}
            className='text-green-600'
          />
        );
      case 'REJECTED':
        return (
          <XCircle
            size={16}
            className='text-red-600'
          />
        );
      default:
        return (
          <Clock
            size={16}
            className='text-yellow-600'
          />
        );
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50'>
      <Toaster position='top-center' />

      {/* Header */}
      <div className='bg-white shadow-sm border-b border-gray-100'>
        <div className='max-w-7xl mx-auto px-6 py-4'>
          <div className='flex justify-between items-center'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl'>
                <Wallet
                  size={24}
                  className='text-white'
                />
              </div>
              <div>
                <h1 className='text-xl font-bold text-gray-800'>E-Wallet</h1>
                <p className='text-sm text-gray-500'>
                  Welcome back, {user?.name}
                </p>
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

      <div className='max-w-7xl mx-auto px-6 py-8'>
        {/* Balance Card */}
        <div className='mb-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden'>
          <div className='absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32'></div>
          <div className='absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24'></div>

          <div className='relative z-10'>
            <div className='flex items-center gap-2 mb-2'>
              <DollarSign
                size={20}
                className='text-blue-200'
              />
              <p className='text-blue-100 text-sm font-medium'>
                Current Balance
              </p>
            </div>
            <p className='text-5xl font-bold mb-4'>
              {balance.toLocaleString()} ETB
            </p>
            <div className='flex items-center gap-2 text-blue-100'>
              <TrendingUp size={16} />
              <span className='text-sm'>Manage your funds securely</span>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          {/* Transaction Form */}
          <div className='bg-white rounded-2xl shadow-lg p-8 border border-gray-100'>
            <div className='flex items-center gap-3 mb-6'>
              {activeTab === 'deposit' ? (
                <ArrowDownCircle
                  size={24}
                  className='text-green-600'
                />
              ) : (
                <ArrowUpCircle
                  size={24}
                  className='text-blue-600'
                />
              )}
              <h2 className='text-2xl font-bold text-gray-800'>
                New Transaction
              </h2>
            </div>

            {/* Tab Switcher */}
            <div className='flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg'>
              <button
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'deposit'
                    ? 'bg-white text-green-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                onClick={() => setActiveTab('deposit')}
              >
                <ArrowDownCircle size={18} />
                Deposit
              </button>
              <button
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'withdrawal'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                onClick={() => setActiveTab('withdrawal')}
              >
                <ArrowUpCircle size={18} />
                Withdrawal
              </button>
            </div>

            <form
              onSubmit={handleRequest}
              className='space-y-5'
            >
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Amount (ETB)
                </label>
                <div className='relative'>
                  <DollarSign
                    className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
                    size={20}
                  />
                  <input
                    type='number'
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                    placeholder='Enter amount'
                    required
                    min='1'
                    step='0.01'
                  />
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  {activeTab === 'deposit'
                    ? 'Payment Method'
                    : 'Withdrawal Method'}
                </label>
                <input
                  type='text'
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  placeholder={
                    activeTab === 'deposit'
                      ? 'e.g., Bank Transfer, Mobile Money'
                      : 'e.g., Bank Account, Mobile Wallet'
                  }
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  {activeTab === 'deposit'
                    ? 'Reference Number'
                    : 'Phone/Account Number'}
                </label>
                <input
                  type='text'
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  placeholder={
                    activeTab === 'deposit'
                      ? 'Transaction reference'
                      : 'Your account/phone number'
                  }
                />
              </div>

              <button
                type='submit'
                className={`w-full py-3 rounded-lg font-medium text-white transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'deposit'
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                }`}
              >
                {activeTab === 'deposit' ? (
                  <ArrowDownCircle size={20} />
                ) : (
                  <ArrowUpCircle size={20} />
                )}
                Submit {activeTab === 'deposit' ? 'Deposit' : 'Withdrawal'}{' '}
                Request
              </button>
            </form>
          </div>

          {/* Transaction History */}
          <div className='bg-white rounded-2xl shadow-lg p-8 border border-gray-100'>
            <div className='flex items-center gap-3 mb-6'>
              <History
                size={24}
                className='text-purple-600'
              />
              <h2 className='text-2xl font-bold text-gray-800'>
                Transaction History
              </h2>
            </div>

            <div className='space-y-3 max-h-[500px] overflow-y-auto pr-2'>
              {transactions.length === 0 ? (
                <div className='text-center py-12'>
                  <div className='w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                    <History
                      size={32}
                      className='text-gray-400'
                    />
                  </div>
                  <p className='text-gray-500'>No transactions yet</p>
                  <p className='text-sm text-gray-400 mt-1'>
                    Your transaction history will appear here
                  </p>
                </div>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className='p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all'
                  >
                    <div className='flex items-start justify-between'>
                      <div className='flex items-start gap-3'>
                        <div
                          className={`p-2 rounded-lg ${
                            tx.type === 'DEPOSIT'
                              ? 'bg-green-100'
                              : 'bg-blue-100'
                          }`}
                        >
                          {tx.type === 'DEPOSIT' ? (
                            <ArrowDownCircle
                              size={20}
                              className='text-green-600'
                            />
                          ) : (
                            <ArrowUpCircle
                              size={20}
                              className='text-blue-600'
                            />
                          )}
                        </div>
                        <div>
                          <p className='font-semibold text-gray-800'>
                            {tx.type}
                          </p>
                          <p className='text-2xl font-bold text-gray-900 mt-1'>
                            {tx.amount.toLocaleString()} ETB
                          </p>
                          {tx.adminRemark && (
                            <p className='text-xs text-gray-500 mt-1'>
                              Note: {tx.adminRemark}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className='flex flex-col items-end gap-2'>
                        <div
                          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                            tx.status === 'APPROVED'
                              ? 'bg-green-100 text-green-800'
                              : tx.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {getStatusIcon(tx.status)}
                          <span>{tx.status}</span>
                        </div>
                        <p className='text-xs text-gray-400'>
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
