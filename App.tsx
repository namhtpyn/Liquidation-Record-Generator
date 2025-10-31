import React, { useState, useRef, useMemo, useEffect } from 'react';
import type { PartyInfo, ServiceItem } from './types';

// Declare types for globally loaded libraries
declare global {
  interface Window {
    htmlToDocx: any;
    saveAs: any;
  }
}

const ThemeToggleButton: React.FC<{ theme: 'light' | 'dark'; toggleTheme: () => void; }> = ({ theme, toggleTheme }) => (
    <button
        onClick={toggleTheme}
        className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        aria-label="Toggle theme"
    >
        {theme === 'light' ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
        ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
        )}
    </button>
);


const DocumentHeader: React.FC = () => (
  <header>
    <div className="flex justify-between items-start mb-8 font-merriweather font-bold text-12pt">
      <div className="text-center">
        <p>CÔNG TY TNHH KADEAU</p>
      </div>
      <div className="text-center">
        <p>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
        <p>Độc lập – Tự do – Hạnh phúc</p>
        <div className="border-t border-black dark:border-gray-500 w-3/4 mx-auto mt-1"></div>
      </div>
    </div>
    <div className="text-center mb-6">
      <h1 className="font-montserrat font-bold text-16pt">BIÊN BẢN NGHIỆM THU THANH LÝ</h1>
      <h1 className="font-montserrat font-bold text-16pt">VÀ XÁC NHẬN HẾT THỜI HẠN BẢO HÀNH</h1>
    </div>
  </header>
);

const EditableInfoLine: React.FC<{
  label: string;
  value: string | number;
  name: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  isTextArea?: boolean;
  isPreviewing: boolean;
}> = ({ label, value, name, onChange, isTextArea = false, isPreviewing }) => {
  if (isPreviewing) {
    return (
      <div className="flex items-start mb-2">
        <label className="w-1/3 pt-1 font-normal" htmlFor={name}>{label}:</label>
        <p className="w-2/3 p-1 font-medium" style={{ whiteSpace: 'pre-wrap' }}>{value}</p>
      </div>
    );
  }

  return (
      <div className="flex items-start mb-2">
        <label className="w-1/3 pt-1 font-normal" htmlFor={name}>{label}:</label>
        {isTextArea ? (
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                className="w-2/3 p-1 bg-white border border-gray-300 rounded transition-shadow focus:shadow-md focus:outline-none dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
                rows={2}
            />
        ) : (
            <input
                id={name}
                name={name}
                type="text"
                value={value}
                onChange={onChange}
                className="w-2/3 p-1 bg-white border border-gray-300 rounded transition-shadow focus:shadow-md focus:outline-none dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
            />
        )}
      </div>
  );
};


const PartyDetails: React.FC<{ 
  info: PartyInfo; 
  onInfoChange: (field: keyof PartyInfo, value: string) => void;
  isPreviewing: boolean;
}> = ({ info, onInfoChange, isPreviewing }) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        onInfoChange(name as keyof PartyInfo, value);
    };

    return (
        <div className="mb-8">
            <h2 className="font-bold">{info.title} ({info.subtitle}):</h2>
            <div className="pl-4 mt-2 space-y-2">
                <EditableInfoLine label="Tên công ty" value={info.companyName} name="companyName" onChange={handleChange} isPreviewing={isPreviewing}/>
                <EditableInfoLine label="Địa chỉ" value={info.address} name="address" onChange={handleChange} isTextArea isPreviewing={isPreviewing} />
                <EditableInfoLine label="Điện thoại" value={info.phone} name="phone" onChange={handleChange} isPreviewing={isPreviewing} />
                <EditableInfoLine label="Mã số thuế" value={info.taxCode} name="taxCode" onChange={handleChange} isPreviewing={isPreviewing} />
                <EditableInfoLine label="Tài khoản số" value={info.account} name="account" onChange={handleChange} isTextArea isPreviewing={isPreviewing} />
                <EditableInfoLine label="Đại diện là" value={info.representative} name="representative" onChange={handleChange} isPreviewing={isPreviewing} />
                <EditableInfoLine label="Chức vụ" value={info.position} name="position" onChange={handleChange} isPreviewing={isPreviewing} />
                <EditableInfoLine label="Giấp phép kinh doanh" value={info.businessLicense} name="businessLicense" onChange={handleChange} isTextArea isPreviewing={isPreviewing} />
            </div>
        </div>
    );
};

const ServiceTable: React.FC<{
  items: ServiceItem[];
  onItemChange: (index: number, field: keyof ServiceItem, value: string) => void;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
  vatRate: number;
  onVatChange: (newRate: number) => void;
  isPreviewing: boolean;
}> = ({ items, onItemChange, onAddItem, onRemoveItem, vatRate, onVatChange, isPreviewing }) => {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const vat = subtotal * (vatRate / 100);
  const total = subtotal + vat;
  const numberFormatter = new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="my-8">
      <p>Chúng tôi đã cùng nhau nghiệm thu dịch vụ sau:</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black dark:border-gray-600 mt-2 min-w-[600px]">
          <thead>
            <tr className="font-bold bg-gray-100 dark:bg-gray-700">
              <th className="border border-black dark:border-gray-600 p-2 w-12">STT</th>
              <th className="border border-black dark:border-gray-600 p-2">DIỄN GIẢI</th>
              <th className="border border-black dark:border-gray-600 p-2 w-24">ĐVT</th>
              <th className="border border-black dark:border-gray-600 p-2 w-24">SỐ LƯỢNG</th>
              <th className="border border-black dark:border-gray-600 p-2 w-40">ĐƠN GIÁ</th>
              <th className="border border-black dark:border-gray-600 p-2 w-40">THÀNH TIỀN</th>
              {!isPreviewing && <th className="border border-black dark:border-gray-600 p-2 w-16 no-print"></th>}
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id}>
                <td className="border border-black dark:border-gray-600 p-2 text-center">{index + 1}</td>
                <td className="border border-black dark:border-gray-600 p-1">
                  {isPreviewing ? <span className="p-1">{item.description}</span> : <input type="text" value={item.description} onChange={(e) => onItemChange(index, 'description', e.target.value)} className="w-full p-1 border-none focus:outline-none bg-transparent" />}
                </td>
                <td className="border border-black dark:border-gray-600 p-1">
                  {isPreviewing ? <span className="p-1 block text-center">{item.unit}</span> : <input type="text" value={item.unit} onChange={(e) => onItemChange(index, 'unit', e.target.value)} className="w-full p-1 text-center border-none focus:outline-none bg-transparent" />}
                </td>
                <td className="border border-black dark:border-gray-600 p-1">
                  {isPreviewing ? <span className="p-1 block text-center">{item.quantity}</span> : <input type="number" value={item.quantity} onChange={(e) => onItemChange(index, 'quantity', e.target.value)} className="w-full p-1 text-center border-none focus:outline-none bg-transparent" min="0" />}
                </td>
                <td className="border border-black dark:border-gray-600 p-1">
                  {isPreviewing ? <span className="p-1 block text-right">{numberFormatter.format(item.unitPrice)}</span> : <input type="number" value={item.unitPrice} onChange={(e) => onItemChange(index, 'unitPrice', e.target.value)} className="w-full p-1 text-right border-none focus:outline-none bg-transparent" min="0"/>}
                </td>
                <td className="border border-black dark:border-gray-600 p-2 text-right bg-gray-50 dark:bg-white/5">{numberFormatter.format(item.total)}</td>
                {!isPreviewing &&
                  <td className="border border-black dark:border-gray-600 p-1 text-center no-print">
                    <button onClick={() => onRemoveItem(index)} className="text-red-500 hover:text-red-700 font-bold">X</button>
                  </td>
                }
              </tr>
            ))}
            {!isPreviewing &&
              <tr>
                <td colSpan={6} className="border border-black dark:border-gray-600 p-1 text-center no-print">
                  <button onClick={onAddItem} className="w-full text-blue-500 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10 font-bold py-1 transition-colors">
                    + Thêm Dịch Vụ
                  </button>
                </td>
                <td className="border border-black dark:border-gray-600 p-1 text-center no-print"></td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="border border-black dark:border-gray-600 p-2 font-bold text-center">TỔNG CỘNG</td>
              <td colSpan={2} className="border border-black dark:border-gray-600 p-2 font-bold text-right">{numberFormatter.format(subtotal)}</td>
              {!isPreviewing && <td className="border border-black dark:border-gray-600 no-print"></td>}
            </tr>
            <tr>
               <td colSpan={4} className="border border-black dark:border-gray-600 p-2 font-bold text-center">
                  {isPreviewing ? (
                      `THUẾ VAT (${vatRate} %)`
                  ) : (
                    <div className="flex items-center justify-center">
                      THUẾ VAT (&nbsp;
                      <input
                          type="number"
                          value={vatRate}
                          onChange={(e) => onVatChange(Number(e.target.value))}
                          className="w-16 text-center font-bold border-b border-gray-400 dark:border-gray-500 focus:outline-none bg-transparent"
                          min="0"
                      />
                      &nbsp;%)
                    </div>
                  )}
                </td>
              <td colSpan={2} className="border border-black dark:border-gray-600 p-2 font-bold text-right">{numberFormatter.format(vat)}</td>
              {!isPreviewing && <td className="border border-black dark:border-gray-600 no-print"></td>}
            </tr>
            <tr>
              <td colSpan={4} className="border border-black dark:border-gray-600 p-2 font-bold text-center">TỔNG</td>
              <td colSpan={2} className="border border-black dark:border-gray-600 p-2 font-bold text-right bg-yellow-100 dark:bg-yellow-400/20">{numberFormatter.format(total)}</td>
              {!isPreviewing && <td className="border border-black dark:border-gray-600 no-print"></td>}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};


const Clauses: React.FC<{date: string}> = ({date}) => (
  <div className="space-y-2">
    <p>- Chất lượng dịch vụ: Đảm bảo đúng chất lượng và tiến độ theo yêu cầu.</p>
    <p>- Hai bên cùng nhau ký biên bản này làm cơ sở cho việc thanh toán.</p>
    <p>- Biên bản này là văn bản xác nhận hoàn thành thời gian bảo hành theo quy định. Kể từ {date}, Khách hàng sử dụng và bảo trì trang web định kỳ theo nhu cầu của Khách hàng.</p>
    <p>- Sau khi nghiệm thu và thanh toán xong giá trị đã thực hiện cho Bên A, hai bên không còn vướng mắc gì thì hợp đồng mặc nhiên được thanh lý.</p>
    <p className="mt-4">Biên bản này được lập thành 4 bản, Công Ty giữ 02 bản, Khách Hàng giữ 02 bản./.</p>
  </div>
);

const SignatureBlock: React.FC<{ partyARep: string, partyBRep: string }> = ({ partyARep, partyBRep}) => (
  <div className="flex justify-around mt-16 pt-8">
    <div className="text-center">
      <p className="font-bold">ĐẠI DIỆN BÊN A (CÔNG TY)</p>
      <p className="mt-24 font-bold">{partyARep.toUpperCase()}</p>
    </div>
    <div className="text-center">
      <p className="font-bold">ĐẠI DIỆN BÊN B (KHÁCH HÀNG)</p>
      <p className="mt-24 font-bold">{partyBRep.toUpperCase()}</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const documentRef = useRef<HTMLDivElement>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const storedTheme = window.localStorage.getItem('theme');
        if (storedTheme) {
            return storedTheme as 'light' | 'dark';
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const [isPreviewing, setIsPreviewing] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const getFormattedDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0];
  };
  
  const [documentDate, setDocumentDate] = useState<string>(getFormattedDateForInput(new Date()));
  const [warrantyDate, setWarrantyDate] = useState<string>('2025-10-31');
  const [vatRate, setVatRate] = useState<number>(10);
  const [contractNumber, setContractNumber] = useState<string>('HĐDV-KAD-AKL-20250414-01');

  const { recordNumber, displayDate } = useMemo(() => {
    if (!documentDate) {
      const today = new Date();
      const day = String(today.getDate()).padStart(2, '0');
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const year = today.getFullYear();
      return {
        recordNumber: `BBNT-KAD-AKL-${year}${month}${day}-01`,
        displayDate: `ngày ${day} tháng ${month} năm ${year}`
      };
    }
    const [year, month, day] = documentDate.split('-');
    const formattedDateYMD = `${year}${month}${day}`;
    return {
      recordNumber: `BBNT-KAD-AKL-${formattedDateYMD}-01`,
      displayDate: `ngày ${day} tháng ${month} năm ${year}`
    };
  }, [documentDate]);
  
  const displayWarrantyDate = useMemo(() => {
    if (!warrantyDate) {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const year = today.getFullYear();
        return `ngày ${day} tháng ${month} năm ${year}`;
    }
    const [year, month, day] = warrantyDate.split('-');
    return `ngày ${day} tháng ${month} năm ${year}`;
  }, [warrantyDate]);


  const initialPartyA: PartyInfo = {
    title: "ĐẠI DIỆN BÊN A",
    subtitle: "CÔNG TY",
    companyName: "CÔNG TY TNHH KADEAU",
    address: "13 Đường số 8B, Khu nhà ở Rạch Bà Tánh, Ấp 5, Xã Bình Hưng, Thành phố Hồ Chí Minh, Việt Nam",
    phone: "0854 383136",
    taxCode: "0317585156",
    account: "1427797979 - Tại Ngân hàng MB Bank PDG Kỳ Đồng",
    representative: "Hoàng Lệ Uyên",
    position: "Tổng Giám Đốc",
    businessLicense: "0317585156 cấp lần đầu ngày 14 tháng 7 năm 2022, thay đổi lần 1 ngày 06 tháng 04 năm 2023",
  };

  const initialPartyB: PartyInfo = {
    title: "ĐẠI DIỆN BÊN B",
    subtitle: "KHÁCH HÀNG",
    companyName: "CÔNG TY TNHH AKEYLA",
    address: "67 Trần Văn Quang, Phường Bảy Hiền, Thành phố Hồ Chí Minh, Việt Nam",
    phone: "0941 602 020",
    taxCode: "0318637753",
    account: "63775388 - Tại Ngân hàng: TMCP Á Châu (ACB) Chi nhánh Nguyễn Văn Trỗi.",
    representative: "Bùi Anh Thư",
    position: "Giám Đốc",
    businessLicense: "0318637753 cấp lần đầu ngày 23 tháng 8 năm 2024, thay đổi lần 2 ngày 16 tháng 5 năm 2025.",
  };
  
  const initialServiceItems: ServiceItem[] = [
    { id: 1, description: "Thiết kế website trọn gói cơ bản", unit: "Gói", quantity: 1, unitPrice: 24545455, total: 24545455 },
  ];

  const [partyA, setPartyA] = useState<PartyInfo>(initialPartyA);
  const [partyB, setPartyB] = useState<PartyInfo>(initialPartyB);
  const [serviceItems, setServiceItems] = useState<ServiceItem[]>(initialServiceItems);

  const handlePartyAChange = (field: keyof PartyInfo, value: string) => {
    setPartyA(prev => ({ ...prev, [field]: value }));
  };

  const handlePartyBChange = (field: keyof PartyInfo, value: string) => {
    setPartyB(prev => ({ ...prev, [field]: value }));
  };

  const handleServiceItemChange = (index: number, field: keyof ServiceItem, value: string) => {
    const newItems = [...serviceItems];
    const itemToUpdate = { ...newItems[index] };

    (itemToUpdate as any)[field] = value;

    const quantity = Number(itemToUpdate.quantity) || 0;
    const unitPrice = Number(itemToUpdate.unitPrice) || 0;
    itemToUpdate.total = quantity * unitPrice;

    newItems[index] = itemToUpdate;
    setServiceItems(newItems);
  };
  
  const addServiceItem = () => {
    setServiceItems(prev => [...prev, {
      id: Date.now(),
      description: "",
      unit: "",
      quantity: 1,
      unitPrice: 0,
      total: 0,
    }]);
  };

  const removeServiceItem = (index: number) => {
    setServiceItems(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleVatChange = (newRate: number) => {
    setVatRate(newRate >= 0 ? newRate : 0);
  };


  const handlePrint = () => {
    window.print();
  };

  const handleSaveDocx = async () => {
    if (!documentRef.current || !window.htmlToDocx || !window.saveAs) {
      alert("Error: A required library for DOCX export is not available.");
      return;
    }
    
    const content = documentRef.current.cloneNode(true) as HTMLElement;
    
    content.querySelectorAll('textarea').forEach(textarea => {
        const parent = textarea.parentNode;
        if(parent) {
            const span = document.createElement('span');
            span.style.whiteSpace = 'pre-wrap';
            span.textContent = textarea.value;
            parent.replaceChild(span, textarea);
        }
    });

    content.querySelectorAll('input').forEach(input => {
        const parent = input.parentNode;
        if(parent) {
             const span = document.createElement('span');
             span.textContent = input.value;
             if (input.classList.contains('font-bold')) {
                 span.style.fontWeight = 'bold';
             }
            parent.replaceChild(span, input);
        }
    });
    
    content.querySelectorAll('.no-print').forEach(el => el.remove());

    try {
      const fileBuffer = await window.htmlToDocx.asBlob(content.innerHTML, {
          orientation: 'portrait',
          margins: {
              top: 720,
              right: 720,
              bottom: 720,
              left: 720,
          }
      });
      window.saveAs(fileBuffer, `BBNT-${recordNumber.split('-')[3]}.docx`);
    } catch (error) {
      console.error("Error creating DOCX file:", error);
      alert("An error occurred while generating the DOCX file.");
    }
  };


  return (
    <div className="font-philosopher text-12pt">
      <div className="no-print p-4 flex justify-center items-center flex-wrap gap-4 sticky top-0 bg-gray-100 dark:bg-gray-950 z-10 shadow-md dark:shadow-none dark:border-b dark:border-gray-800">
        {isPreviewing ? (
            <div className="w-full flex justify-between items-center">
                <button onClick={() => setIsPreviewing(false)} className="bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white font-bold py-2 px-6 rounded transition-colors duration-200">
                    Trở Về Chỉnh Sửa
                </button>
                <div className="flex items-center gap-2">
                    <button onClick={handlePrint} className="bg-teal-500 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold py-2 px-4 rounded transition-colors duration-200">
                      In Văn Bản
                    </button>
                    <button onClick={handlePrint} className="bg-blue-500 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-2 px-4 rounded transition-colors duration-200">
                      Lưu PDF
                    </button>
                    <button onClick={handleSaveDocx} className="bg-green-500 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-500 text-white font-bold py-2 px-4 rounded transition-colors duration-200">
                      Lưu File DOCX
                    </button>
                    <ThemeToggleButton theme={theme} toggleTheme={toggleTheme} />
                </div>
            </div>
        ) : (
            <>
              <div className="flex flex-col items-center">
                  <label htmlFor="documentDate" className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">Ngày Lập Biên Bản</label>
                  <input 
                      type="date"
                      id="documentDate"
                      value={documentDate}
                      onChange={(e) => setDocumentDate(e.target.value)}
                      className="p-2 bg-white border border-gray-300 rounded dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
                  />
              </div>
              <div className="flex flex-col items-center">
                  <label htmlFor="warrantyDate" className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">Ngày Hết Hiệu Lực Bảo Hành</label>
                  <input 
                      type="date"
                      id="warrantyDate"
                      value={warrantyDate}
                      onChange={(e) => setWarrantyDate(e.target.value)}
                      className="p-2 bg-white border border-gray-300 rounded dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
                  />
              </div>
              <div className="flex items-end h-full gap-2">
                  <button onClick={() => setIsPreviewing(true)} className="bg-purple-500 hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-500 text-white font-bold py-2 px-4 rounded transition-colors duration-200">
                    Xem Trước
                  </button>
              </div>
              <div className="flex items-end h-full">
                  <ThemeToggleButton theme={theme} toggleTheme={toggleTheme} />
              </div>
            </>
        )}
      </div>

      <main className="p-4 sm:p-8 flex justify-center items-start">
        <div ref={documentRef} className="w-full max-w-4xl bg-white p-8 sm:p-12 shadow-lg dark:bg-gray-900 dark:shadow-2xl dark:shadow-black/20" id="document-content">
          <DocumentHeader />

          <div>
            <p className="text-right italic mb-4">Số: {recordNumber}</p>
            <p className="mb-4">
              - Căn cứ hợp đồng số{' '}
              {isPreviewing ? (
                <span className="p-1 font-semibold">{contractNumber}</span>
              ) : (
                <input
                  type="text"
                  value={contractNumber}
                  onChange={(e) => setContractNumber(e.target.value)}
                  className="p-1 bg-white border border-gray-300 rounded transition-shadow focus:shadow-md focus:outline-none w-72 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
                  aria-label="Contract Number"
                />
              )}
            </p>
            <p className="mb-6">Hôm nay, {displayDate}, chúng tôi gồm có:</p>
          </div>

          <PartyDetails info={partyA} onInfoChange={handlePartyAChange} isPreviewing={isPreviewing} />
          <PartyDetails info={partyB} onInfoChange={handlePartyBChange} isPreviewing={isPreviewing} />

          <ServiceTable 
            items={serviceItems} 
            onItemChange={handleServiceItemChange}
            onAddItem={addServiceItem}
            onRemoveItem={removeServiceItem}
            vatRate={vatRate}
            onVatChange={handleVatChange}
            isPreviewing={isPreviewing}
          />

          <Clauses date={displayWarrantyDate} />

          <SignatureBlock partyARep={partyA.representative} partyBRep={partyB.representative} />
        </div>
      </main>
    </div>
  );
};

export default App;
