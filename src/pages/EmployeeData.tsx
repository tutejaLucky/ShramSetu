import React, { useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { columnDefs } from '@/table/EploayTableColumn';
import { Button } from '@/components/ui/button';
import { TbFilterSearch } from 'react-icons/tb';
import { Badge } from '@/components/ui/badge';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { MultipleSelect } from '@/components/ui/Multiselecter';
import { LocationSelect } from '@/components/ui/LocationSelect';
import { AppDispatch, RootState } from '@/store';
import { useDispatch, useSelector } from 'react-redux';
import WorkerDetails from '@/components/shared/WorkerDetails';
import Loading from '@/components/reusable/Loading';
import { advancedFilter } from '@/features/homePage/homePageSlice';
import { searchCompanies } from '@/features/admin/adminPageSlice';

const EmployeeData: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { advancedFilter: filterData, loading } =
    useSelector((state: RootState) => state.homePage);
  const { companies } = useSelector((state: RootState) => state.adminPage);

  const [selectedEmpId, setSelectedEmpId] = useState<any | null>(null);
  // const [excludePreviousCompany, setExcludePreviousCompany] =
  //   useState<boolean>(false);
  // const [excludePreviousIndustry, setExcludePreviousIndustry] =
  //   useState<boolean>(false);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  // const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);

  const [open, setOpen] = useState<boolean>(false);


  useEffect(() => {
    dispatch(searchCompanies());
  }, [dispatch]);

  const defaultColDef = useMemo(
    () => ({
      filter: 'agTextColumnFilter',
      floatingFilter: true,
    }),
    [],
  );

  const toggleShowDetails = (empIdOrRow?: string | any) => {
    setSelectedEmpId(empIdOrRow ?? null);
  };

  // Extract options from filterData
  const extractOptions = (data: any) =>
    data?.map((item: any) => ({
      value: item.value || item.companyID,
      label: item.text || item.name
    })) || [];

  const companyOptions = extractOptions(companies);
  const districtOptions = extractOptions(filterData?.district);
  const stateOptions = extractOptions(filterData?.state);

  const payload: any = {
    company: selectedCompanies,
    location: selectedLocations,

    district: selectedDistricts,
    state: selectedStates,
  };
  const handleSubmit = () => {
    dispatch(advancedFilter(payload));
  };

  return (
    <>
     
        
            <WorkerDetails
              worker={selectedEmpId}
              toggleDetails={toggleShowDetails}
              setOpen={setOpen}
              open={open && !!selectedEmpId}
              onOpenChange={(isOpen) => {
                if (!isOpen) {
                  setSelectedEmpId(null);
                  setOpen(false);
                }
              }}
            />
      
    

  
      <div className="grid grid-cols-[350px_1fr]">
        {loading && <Loading />}
        <div className="h-[calc(100vh-70px)] overflow-hidden border-r">
          <div className="h-[50px] w-full bg-[#e0f2f1] flex items-center justify-between px-[10px]">
            <p className="flex gap-[5px] items-center font-[600]">
              <TbFilterSearch />
              Filters
            </p>
            <Badge className="bg-[#115e59] rounded-full hover:bg-[#0d4a46]">
              {(Array.isArray(filterData) ? filterData : filterData?.result ?? [])?.length} Records
            </Badge>
          </div>
          <div className="h-[calc(100vh-0px)] overflow-y-auto px-[10px] bg-neutral-white">
            <Accordion type="multiple">
              <AccordionItem value="item-1" className="border-neutral-300">
                <AccordionTrigger className="text-slate-600 text-[17px] hover:no-underline">
                  Companies
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-[10px]">
                  <MultipleSelect
                    options={companyOptions}
                    value={selectedCompanies}
                    onValueChange={setSelectedCompanies}
                    variant={'secondary'}
                    className="w-full"
                    PannelClassName="min-w-[320px]"
                    maxCount={2}
                    handleSubmit={handleSubmit}
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border-neutral-300">
                <AccordionTrigger className="text-slate-600 text-[17px] hover:no-underline">
                  Location
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-[10px]">
                  <LocationSelect
                    value={selectedLocations}
                    onChange={setSelectedLocations}
                    placeholder="Type to search locations..."
                    className="w-full"
                  />
                  <Button
                    type="button"
                    size="sm"
                    className="bg-[#115e59] hover:bg-[#0d4a46] text-white"
                    onClick={handleSubmit}
                  >
                    Apply
                  </Button>
                </AccordionContent>
              </AccordionItem>
      
              <AccordionItem value="item-5" className="border-neutral-300">
                <AccordionTrigger className="text-slate-600 text-[17px] hover:no-underline">
                  District
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-[10px]">
                  <MultipleSelect
                    options={districtOptions}
                    value={selectedDistricts}
                    onValueChange={setSelectedDistricts}
                    variant={'secondary'}
                    className="w-full"
                    PannelClassName="min-w-[320px]"
                    maxCount={2}
                    handleSubmit={handleSubmit}
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-6" className="border-neutral-300">
                <AccordionTrigger className="text-slate-600 text-[17px] hover:no-underline">
                  State
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-[10px]">
                  <MultipleSelect
                    options={stateOptions}
                    value={selectedStates}
                    onValueChange={setSelectedStates}
                    variant={'secondary'}
                    className="w-full"
                    PannelClassName="min-w-[320px]"
                    maxCount={2}
                    handleSubmit={handleSubmit}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
          {loading && <Loading />}
    
        </div>
        <div className="relative">
          <div
            className={`ag-theme-quartz h-[calc(100vh-70px)]`}
          >
            <AgGridReact
              suppressCellFocus={true}
              defaultColDef={defaultColDef}
              columnDefs={columnDefs}
              rowData={Array.isArray(filterData) ? filterData : (filterData?.result ?? [])}
              pagination={true}
              context={{ toggleShowDetails, setOpen }}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeData;
