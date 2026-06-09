import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { columnDefs } from '@/table/ListWorkerTable';
import { DatePicker, Space } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  fetchWorkers,
  fetchWorkerDetailsByKey,
  handleEmpStatus,
} from '@/features/admin/adminPageSlice';
import { normalizeWorkerDetailsFromApi } from '@/lib/normalizeWorkerDetailsFromApi';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';
import WorkerDetails from '@/components/shared/WorkerDetails';
import ShareWorkersDialog, {
  type SelectedWorkerItem,
} from '@/components/shared/ShareWorkersDialog';
import Loading from '@/components/reusable/Loading';
import { isPlaceholderDisplayValue, toProperCaseName } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { SearchOutlined } from '@mui/icons-material';
import { Download, Send } from 'lucide-react';
import FilterListAltIcon from '@mui/icons-material/FilterListAlt';
import { FileUploadDialog } from './FileUploadDialog';
import { useNavigate } from 'react-router-dom';
import type { AgGridReact as AgGridReactType } from 'ag-grid-react';
const { RangePicker } = DatePicker;

function excelCell(value: unknown): string {
  const text = value == null ? '' : String(value).trim();
  return isPlaceholderDisplayValue(text) ? '' : text;
}

/** Match visible AgGrid columns in ListWorkerTable */
function workerToExcelRow(
  worker: any,
): Record<string, string | number | undefined> {
  const fullName = `${worker.empFirstName ?? ''} ${worker.empLastName ?? ''}`.trim();
  return {
    'Full Name': excelCell(fullName),
    Phone: excelCell(worker.empMobile),
    'E-mail': excelCell(worker.empEmail),
    DOB: excelCell(worker.empDOB),
    Gender: excelCell(worker.empGender),
    Aadhar: excelCell(worker.adhaar),
    Department: excelCell(worker.empDepartment),
    Designation: excelCell(worker.empDesignation),
    InsertedAt: excelCell(worker.empInsertedAt),
  };
}

function getWorkerId(row: any): string {
  return row?.employeeID ?? row?.empId ?? row?.empCode ?? '';
}

function toSelectedWorkerItem(row: any): SelectedWorkerItem {
  const firstName = toProperCaseName(row?.empFirstName ?? '');
  const lastName = toProperCaseName(row?.empLastName ?? '');
  const name =
    `${firstName} ${lastName}`.trim() || toProperCaseName(row?.empName ?? '');
  return {
    empCode: getWorkerId(row),
    mobile: row?.empMobile ?? row?.mobile ?? '',
    name: isPlaceholderDisplayValue(name) ? '' : name,
    externalId: row?.externalId  ?? '',
  };
}

const ListWorker: React.FC = () => {
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedWorkers, setSelectedWorkers] = useState<SelectedWorkerItem[]>(
    [],
  );
  const gridRef = useRef<AgGridReactType>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { workers, loading, loadingworkerlist } = useSelector(
    (state: RootState) => state.adminPage,
  );

  const [selectedEmpId, setSelectedEmpId] = useState<any | null>(null);
  const [workerDetails, setWorkerDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [status, setStatus] = useState('PEN'); // Default status
  const [startDateRange, setStartDate] = useState<string>('');
  const [endDateRange, setEndDate] = useState<string>('');

  const detailsKey = selectedEmpId
    ? (selectedEmpId.employeeID ??
      selectedEmpId.empId ??
      selectedEmpId.empCode ??
      selectedEmpId)
    : null;

  useEffect(() => {
    if (!detailsKey || typeof detailsKey !== 'string') {
      setWorkerDetails(null);
      return;
    }
    setWorkerDetails(null);
    setDetailsLoading(true);
    dispatch(fetchWorkerDetailsByKey(detailsKey))
      .unwrap()
      .then((data: any) => {
        setWorkerDetails(normalizeWorkerDetailsFromApi(data));
      })
      .catch(() => {
        setWorkerDetails(null);
      })
      .finally(() => {
        setDetailsLoading(false);
      });
  }, [detailsKey, dispatch]);

  const handleDateRangeUpdate = (dates: any) => {
    if (dates && dates.length === 2) {
      const [startDate, endDate] = dates;
      const formattedStartDate = format(startDate.toDate(), 'dd-MM-yyyy');
      const formattedEndDate = format(endDate.toDate(), 'dd-MM-yyyy');

      setStartDate(formattedStartDate);
      setEndDate(formattedEndDate);

      // Dispatch the fetchWorkers with the formatted dates
      dispatch(
        fetchWorkers({
          startDate: formattedStartDate,
          endDate: formattedEndDate,
        }),
      );
    } else {
      console.error('Invalid date range');
    }
  };

  useEffect(() => {
    dispatch(
      //@ts-ignore
      fetchWorkers({}),
    );
  }, []);

  const handleStatusChange = (value: any) => {
    setStatus(value);
    dispatch(
      fetchWorkers({
        startDate: startDateRange,
        endDate: endDateRange,
      }),
    );
  };

  const toggleShowDetails = (empId?: string) => {
    setSelectedEmpId(empId ?? null);
  };

  const defaultColDef = useMemo(
    () => ({
      filter: 'agTextColumnFilter',
      floatingFilter: true,
    }),
    [],
  );

  const formattedWorkers = useMemo(
    () =>
      (workers ?? []).map((worker: any) => ({
        ...worker,
        empFirstName: toProperCaseName(worker?.empFirstName ?? ''),
        empLastName: toProperCaseName(worker?.empLastName ?? ''),
        empName:
          toProperCaseName(
            `${worker?.empFirstName ?? ''} ${worker?.empLastName ?? ''}`,
          ) || toProperCaseName(worker?.empName ?? ''),
      })),
    [workers],
  );



  const handleDownloadExcel = () => {
    if (!formattedWorkers.length) {
      toast({
        variant: 'destructive',
        title: 'No data',
        description: 'No employee details to download',
      });
      return;
    }
    const rows = formattedWorkers.map(workerToExcelRow);
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');
    const fileName = `employee-details-${format(new Date(), 'yyyy-MM-dd-HHmm')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    toast({
      title: 'Downloaded',
      description: `Exported ${formattedWorkers.length} employee(s) to ${fileName}`,
    });
  };

  const handleStatus = (status: string) => {
    const empUid =
      typeof selectedEmpId === 'object' && selectedEmpId?.employeeID
        ? selectedEmpId.employeeID
        : selectedEmpId;
    if (!empUid) return;
    dispatch(
      handleEmpStatus({
        empUid,
        empStatus: status,
      }),
    ).then((response: any) => {
      if (response.payload.success) {
        toast({ title: 'Success!!', description: response.payload.message });
 
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: response.payload.message,
        });
      }
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-75px)] p-4">
      {(loading || loadingworkerlist) && <Loading />}
      <div className="mb-4">
        <Space direction="vertical" size={12} className="flex-row">
          <RangePicker
            onChange={handleDateRangeUpdate}
            format="DD-MM-YYYY"
            className="w-full"
          />

          <Button
            type="submit"
            className="shadow bg-[#115e59] hover:bg-[#0d4a46] shadow-slate-500 w-[120px] gap-2 h-8"
            onClick={() => handleStatusChange(status)}
          >
            <SearchOutlined />
            Search
          </Button>
          <Button
            type="button"
            variant="outline"
            className="gap-2 h-8"
            onClick={handleDownloadExcel}
            disabled={!formattedWorkers.length}
          >
            <Download className="h-4 w-4" />
            Download Excel
          </Button>
          <Button
            type="button"
            className="shadow bg-[#115e59] hover:bg-[#0d4a46] shadow-slate-500 gap-2 h-8"
            onClick={() => {
              const selected = gridRef.current?.api?.getSelectedRows() ?? [];
              const items = selected
                .map(toSelectedWorkerItem)
                .filter((w) => w.empCode);
              if (items.length === 0) {
                toast({
                  variant: 'destructive',
                  title: 'No selection',
                  description: 'Please select one or more workers.',
                });
                return;
              }
              setSelectedWorkers(items);
              setShareDialogOpen(true);
            }}
          >
            <Send className="h-4 w-4" />
            Send
          </Button>
          <Button
            className="shadow bg-[#115e59] hover:bg-[#0d4a46] shadow-slate-500 w-[120px] gap-2 h-8"
            onClick={() => navigate('/employee-list')}
          >
            <FilterListAltIcon />
            Filter
          </Button>
        </Space>
      </div>

      <div className="ag-theme-quartz h-full">
        <AgGridReact
          ref={gridRef}
          rowData={formattedWorkers}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          rowSelection="multiple"
          suppressRowClickSelection={true}
          pagination={true}
          context={{ toggleShowDetails }}
          suppressCellFocus={true}
        />

        {selectedEmpId && (
          <WorkerDetails
            showEdit
            worker={workerDetails}
            open={Boolean(selectedEmpId)}
            onOpenChange={(open) => {
              if (!open) {
                setSelectedEmpId(null);
                setWorkerDetails(null);
              }
            }}
            onWorkerUpdated={() => {
              if (detailsKey) {
                dispatch(fetchWorkerDetailsByKey(detailsKey))
                  .unwrap()
                  .then((data: any) =>
                    setWorkerDetails(normalizeWorkerDetailsFromApi(data)),
                  );
              }
            }}
            detailsLoading={detailsLoading}
            handleStatus={handleStatus}
          />
        )}
      </div>
      {isDialogOpen && (
        <FileUploadDialog onClose={() => setDialogOpen(false)} />
      )}
      <ShareWorkersDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        selectedWorkers={selectedWorkers}
        onSuccess={() => {
          gridRef.current?.api?.deselectAll();
          setSelectedWorkers([]);
        }}
      />
    </div>
  );
};

export default ListWorker;
