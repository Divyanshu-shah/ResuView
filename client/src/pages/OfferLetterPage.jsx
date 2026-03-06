import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Download, Share2, ArrowLeft, Printer, Sparkles, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function OfferLetterPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [offer, setOffer] = useState(null);
    const [loading, setLoading] = useState(true);
    const letterRef = useRef();

    useEffect(() => {
        const fetchOffer = async () => {
            try {
                const { data } = await api.get(`/interviews/${id}/offer-letter`);
                setOffer(data.data.offer);
            } catch (err) {
                toast.error('You are not yet eligible for an offer letter or the interview is incomplete.');
                navigate(`/interviews/${id}/scorecard`);
            } finally {
                setLoading(false);
            }
        };
        fetchOffer();
    }, [id]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <LoadingSpinner text="Generating your offer letter..." />;
    if (!offer) return null;

    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
                <div className="flex items-center gap-3">
                    <Link to={`/interviews/${id}/scorecard`} className="btn-ghost p-2">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-xl font-bold text-dark-100">Mock Offer Letter</h1>
                </div>
                <div className="flex gap-2">
                    <button onClick={handlePrint} className="btn-secondary py-2">
                        <Printer className="w-4 h-4" /> Print
                    </button>
                    <button onClick={() => toast.success('Feature coming soon!')} className="btn-primary py-2">
                        <Download className="w-4 h-4" /> Download PDF
                    </button>
                </div>
            </div>

            <div className="bg-primary-500/10 border border-primary-500/20 p-4 rounded-xl flex items-center gap-3 no-print">
                <Sparkles className="w-5 h-5 text-primary-400" />
                <p className="text-sm text-primary-300">
                    <strong>Congratulations!</strong> Your performance in the <strong>{offer.interviewTitle}</strong> interview was exceptional.
                </p>
            </div>

            {/* The Actual Letter */}
            <div ref={letterRef} className="bg-white text-gray-900 p-6 sm:p-12 lg:p-20 shadow-2xl rounded-sm font-serif min-h-[600px] sm:min-h-[1056px] relative overflow-hidden">
                {/* Confetti styling background (subtle) */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rotate-45 translate-x-32 -translate-y-32" />

                {/* Letterhead */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-10 sm:mb-16 relative z-10">
                    <div>
                        <div className="text-3xl font-black tracking-tighter text-black flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                                <ShieldCheck className="w-5 h-5 text-white" />
                            </div>
                            {offer.companyName.toUpperCase()}
                        </div>
                        <p className="text-xs text-gray-500 font-sans uppercase tracking-[0.2em]">Global Talent Solutions</p>
                    </div>
                    <div className="text-right text-gray-400 font-sans text-[10px] uppercase leading-relaxed">
                        100 Tech Plaza, Complex 4<br />
                        San Francisco, CA 94103<br />
                        United States
                    </div>
                </div>

                <div className="mb-10 font-sans text-sm text-gray-500">
                    {dateStr}
                </div>

                <div className="mb-10">
                    <p className="font-bold text-lg mb-1">{offer.candidateName}</p>
                    <p className="text-gray-600 text-sm">Professional Candidate</p>
                </div>

                <h2 className="text-2xl font-bold mb-8 border-b-2 border-gray-100 pb-4">OFFER OF EMPLOYMENT</h2>

                <div className="space-y-6 text-[15px] leading-relaxed text-gray-800">
                    <p>
                        Dear <strong>{offer.candidateName}</strong>,
                    </p>
                    <p>
                        We were extremely impressed by your performance during our rigorous selective interview process for the
                        <strong> {offer.interviewTitle}</strong> position. Based on your technical proficiency, problem-solving skills, and
                        collaborative mindset, we are delighted to extend this mock offer of employment to join the <strong>{offer.companyName}</strong> team.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 my-6 sm:my-10 bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-100 font-sans">
                        <div>
                            <p className="text-[10px] uppercase text-gray-400 font-bold mb-1">Position</p>
                            <p className="font-bold">{offer.interviewTitle}</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase text-gray-400 font-bold mb-1">Annual Compensation</p>
                            <p className="font-bold">{offer.salaryRange}</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase text-gray-400 font-bold mb-1">Department</p>
                            <p className="font-bold">Engineering / Product Group</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase text-gray-400 font-bold mb-1">Employment Type</p>
                            <p className="font-bold">Full-Time (Remote)</p>
                        </div>
                    </div>

                    <p>
                        During your interview, you demonstrated a score of <strong>{offer.score}%</strong>, placing you in our top percentile of candidates.
                        We believe your unique expertise will contribute significantly to our mission of building next-generation technology.
                    </p>

                    <p>
                        This letter is a celebration of your preparation and a simulator of your success. We are confident that with continued
                        dedication, your professional goals are well within reach.
                    </p>

                    <p className="pt-8">
                        Best Regards,<br /><br />
                        <span className="font-bold text-xl italic text-gray-900 border-b border-gray-300 pb-1 px-2">ResuView</span><br />
                        <span className="text-sm text-gray-500 mt-2 block">Global Recruitment Head</span>
                    </p>
                </div>

                {/* Footer */}
                <div className="absolute bottom-12 left-12 right-12 border-t border-gray-100 pt-6 text-[10px] text-gray-400 text-center font-sans tracking-wide">
                    THIS IS A SIMULATED OFFER LETTER GENERATED BY RESUVIEW FOR PERFORMANCE RECOGNITION.
                    IT DOES NOT CONSTITUTE A REAL CONTRACT OR LEGAL GUARANTEE.
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: black !important; }
          main { padding: 0 !important; max-width: 100% !important; margin: 0 !important; }
          .bg-dark-950 { background: white !important; }
          .max-w-4xl { max-width: 100% !important; }
        }
      ` }} />
        </div>
    );
}
