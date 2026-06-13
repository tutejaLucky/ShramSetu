import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, Skeleton } from 'antd';
import { Line } from '@ant-design/charts';
import {
  FileText,
  Building2,
  Users,
  Briefcase,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { AppDispatch, RootState } from '@/store';
import {
  AdminRecentClientItem,
  AnalyticsMonthlyItem,
  ClientRecentApplicationItem,
  fetchAnalytics,
} from '@/features/homePage/homePageSlice';
import { getLoggedInUserType } from '@/lib/routeAccess';

const dashboardCardClass =
  'bg-white border border-gray-100 rounded-xl min-w-0 !shadow-[0_0_12px_rgba(0,0,0,0.1)]';

const dashboardCardTitleClass = 'font-semibold text-gray-900';

const getInitials = (firstName?: string, lastName?: string) => {
  const name = [firstName, lastName].filter(Boolean).join(' ');
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

const applicationStatusLabel: Record<string, string> = {
  PEN: 'Pending',
  APR: 'Approved',
  REJ: 'Rejected',
  HOLD: 'On Hold',
};

const applicationStatusClass: Record<string, string> = {
  PEN: 'bg-amber-100 text-amber-800 border-amber-200',
  APR: 'bg-green-100 text-green-800 border-green-200',
  REJ: 'bg-red-100 text-red-800 border-red-200',
  HOLD: 'bg-blue-100 text-blue-800 border-blue-200',
};

const HomePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { analytics, analyticsLoading } = useSelector(
    (state: RootState) => state.homePage,
  );
  const isAdmin = getLoggedInUserType() === 'admin';

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  if (analyticsLoading && !analytics) {
    return (
      <div className="w-full min-h-full p-4 md:p-6 space-y-6 overflow-x-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card
              key={i}
              className="bg-white border border-gray-100 rounded-xl !shadow-[0_0_12px_rgba(0,0,0,0.1)]"
              styles={{ body: { padding: '1.25rem' } }}
            >
              <Skeleton active paragraph={{ rows: 2 }} />
            </Card>
          ))}
        </div>
        <Card
          title={
            <span className={dashboardCardTitleClass}>Applications Trend</span>
          }
          className={dashboardCardClass}
        >
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
        <Card
          title={
            <span className={dashboardCardTitleClass}>
              {isAdmin ? 'Recent Clients' : 'Recent Applications'}
            </span>
          }
          className={dashboardCardClass}
        >
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      </div>
    );
  }

  const adminCards = [
    {
      title: 'Total Workers',
      value: analytics?.totalWorkers ?? 0,
      icon: <Users className="w-8 h-8 text-rose-600" />,
      bg: 'bg-rose-50',
    },
    {
      title: 'Total Companies',
      value: analytics?.totalCompanies ?? 0,
      icon: <Building2 className="w-8 h-8 text-amber-600" />,
      bg: 'bg-amber-50',
    },
    {
      title: 'Total Clients',
      value: analytics?.totalClients ?? 0,
      icon: <Users className="w-8 h-8 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      title: 'Active Jobs',
      value: analytics?.totalActiveJobs ?? 0,
      icon: <Briefcase className="w-8 h-8 text-violet-600" />,
      bg: 'bg-violet-50',
    },
    {
      title: 'Total Applications',
      value: analytics?.totalApplications ?? 0,
      icon: <FileText className="w-8 h-8 text-blue-600" />,
      bg: 'bg-blue-50',
    },
  ];

  const clientCards = [
    {
      title: 'Total Workers',
      value: analytics?.totalWorkers ?? 0,
      icon: <Users className="w-8 h-8 text-rose-600" />,
      bg: 'bg-rose-50',
    },
    {
      title: 'Approved Jobs',
      value: analytics?.totalCompanies ?? 0,
      icon: <CheckCircle className="w-8 h-8 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      title: 'Pending Jobs',
      value: analytics?.totalClients ?? 0,
      icon: <Clock className="w-8 h-8 text-amber-600" />,
      bg: 'bg-amber-50',
    },
    {
      title: 'Active Jobs',
      value: analytics?.totalActiveJobs ?? 0,
      icon: <Briefcase className="w-8 h-8 text-violet-600" />,
      bg: 'bg-violet-50',
    },
    {
      title: 'Total Applications',
      value: analytics?.totalApplications ?? 0,
      icon: <FileText className="w-8 h-8 text-blue-600" />,
      bg: 'bg-blue-50',
    },
  ];

  const cards = isAdmin ? adminCards : clientCards;

  const chartData =
    analytics?.monthlyApplications?.map((item: AnalyticsMonthlyItem) => ({
      month: item.month,
      value: item.totalApplications,
    })) ?? [];

  const recentClients = (analytics?.monthlyWorkers ??
    []) as AdminRecentClientItem[];
  const recentApplications = (analytics?.monthlyWorkers ??
    []) as ClientRecentApplicationItem[];

  const chartHeight = 320;
  const maxChartValue = Math.max(
    ...chartData.map((item:any) => item.value),
    0,
  );
  const areaConfig = {
    data: chartData,
    xField: 'month',
    yField: 'value',
    marginTop: 28,
    shapeField: 'smooth',
    scale: {
      y: {
        domain: [0, maxChartValue > 0 ? maxChartValue * 1.15 : 10],
      },
    },
    style: {
      fill: 'linear-gradient(-90deg, rgba(37, 99, 235, 0.28) 0%, rgba(37, 99, 235, 0.02) 100%)',
      stroke: '#2563eb',
      lineWidth: 2,
    },
    point: {
      shapeField: 'circle',
      sizeField: 5,
      style: {
        fill: '#2563eb',
        stroke: '#2563eb',
      },
    },
    axis: {
      x: {
        line: true,
        lineStroke: '#d1d5db',
        lineLineWidth: 1,
      },
      y: {
        line: true,
        lineStroke: '#d1d5db',
        lineLineWidth: 1,
        grid: true,
        gridLineDash: [4, 4],
        gridStroke: '#e5e7eb',
      },
    },
    label: {
      text: (datum: { value: number }) => String(datum.value),
      style: {
        dy: -10,
        fill: '#374151',
        fontSize: 12,
        fontWeight: 500,
      },
    },
    interaction: {
      tooltip: {
        marker: false,
      },
    },
  };

  return (
    <div className="w-full h-full p-4 md:p-6 space-y-6 overflow-y-auto min-w-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 min-w-0">
        {cards.map((card) => (
          <Card
            key={card.title}
            className="bg-white border border-gray-100 rounded-xl !shadow-[0_0_12px_rgba(0,0,0,0.1)]"
            styles={{ body: { padding: '1.25rem' } }}
          >
            <div className="flex items-center gap-4">
              <div className={`flex-shrink-0 p-3 rounded-xl ${card.bg}`}>
                {card.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-600 m-0">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-1 m-0 leading-tight">
                  {Number(card.value).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
        <Card
          title={
            <span className={dashboardCardTitleClass}>Applications Trend</span>
          }
          className={dashboardCardClass}
          styles={{ body: { padding: '1.25rem' } }}
        >
          <div
            className="min-w-0 w-full overflow-visible"
            style={{ height: chartHeight }}
          >
            {chartData.length > 0 ? (
              <Line
                {...areaConfig}
                height={chartHeight}
                style={{ maxWidth: '100%' }}
              />
            ) : (
              <div
                className="flex items-center justify-center text-gray-500"
                style={{ height: chartHeight }}
              >
                No applications trend data available
              </div>
            )}
          </div>
        </Card>

        {isAdmin ? (
          <Card
            className={`${dashboardCardClass} overflow-hidden`}
            styles={{ body: { padding: 0 } }}
            title={
              <span className={dashboardCardTitleClass}>Recent Clients</span>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-gray-600">
                    <th className="px-5 py-3 font-semibold">Full Name</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Phone</th>
                    <th className="px-5 py-3 font-semibold">Company</th>
                    <th className="px-5 py-3 font-semibold">Branch</th>
                  </tr>
                </thead>
                <tbody>
                  {recentClients.length > 0 ? (
                    recentClients.map((client, index) => (
                      <tr
                        key={`${client.week}-${client.clientEmail}-${index}`}
                        className="border-t border-gray-100 text-gray-700"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-blue-50 text-blue-600 text-xs font-medium">
                                {getInitials(
                                  client.clientFirstName,
                                  client.clientLastName,
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-gray-900">
                              {[client.clientFirstName, client.clientLastName]
                                .filter(Boolean)
                                .join(' ')}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">{client.clientEmail}</td>
                        <td className="px-5 py-4">{client.clientMobile}</td>
                        <td className="px-5 py-4">{client.companyName}</td>
                        <td className="px-5 py-4">{client.branchName}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-8 text-center text-gray-500"
                      >
                        No recent clients found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card
            className={`${dashboardCardClass} overflow-hidden`}
            styles={{ body: { padding: 0 } }}
            title={
              <span className={dashboardCardTitleClass}>
                Recent Applications
              </span>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-gray-600">
                    <th className="px-5 py-3 font-semibold">Worker Name</th>
                    <th className="px-5 py-3 font-semibold">Company</th>
                    <th className="px-5 py-3 font-semibold">Job Title</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApplications.length > 0 ? (
                    recentApplications.map((application, index) => (
                      <tr
                        key={`${application.week}-${application.empFirstName}-${index}`}
                        className="border-t border-gray-100 text-gray-700"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-blue-50 text-blue-600 text-xs font-medium">
                                {getInitials(
                                  application.empFirstName,
                                  application.empLastName,
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-gray-900">
                              {[
                                application.empFirstName,
                                application.empLastName,
                              ]
                                .filter(Boolean)
                                .join(' ')}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">{application.companyName}</td>
                        <td className="px-5 py-4">{application.jobTitle}</td>
                        <td className="px-5 py-4">
                          <Badge
                            variant="outline"
                            className={
                              applicationStatusClass[application.status] ??
                              applicationStatusClass.PEN
                            }
                          >
                            {applicationStatusLabel[application.status] ??
                              application.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-8 text-center text-gray-500"
                      >
                        No recent applications found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default HomePage;
