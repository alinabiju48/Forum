
import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, 
  MessageSquare, 
  BookOpen, 
  Plus, 
  ArrowUp, 
  ChevronRight, 
  Star,
  Zap,
  CheckCircle2
} from 'lucide-react';

import { Question, User, Subject, Difficulty, QuestionType, Urgency } from './types';
import { mockQuestions, currentUser as initialUser } from './mockData';
import { SUBJECTS } from './constants';
import { getAIAssistance } from './geminiService';
import { supabase, isSupabaseReady } from './supabaseClient';

// --- Shared Components ---




const QuestionListItem: React.FC<{ question: Question }> = ({ question }) => {
  const urgencyColors: Record<Urgency, string> = {
    'Needs answer soon': 'bg-orange-50 text-orange-600 border-orange-100',
    'Exam tomorrow': 'bg-red-50 text-red-600 border-red-100 animate-pulse',
    'General discussion': 'bg-slate-50 text-slate-500 border-slate-100'
  };

  return (
    <Link to={`/question/${question.id}`} className="block group">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-xl transition-all relative overflow-hidden">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-2 items-center">
             <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${urgencyColors[question.urgency]}`}>
              {question.urgency}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">By Anonymous • {new Date(question.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-sm font-black text-slate-800">{question.upvotes}</p>
              <p className="text-[9px] text-slate-400 font-black uppercase">Votes</p>
            </div>
            <div className={`text-center px-3 py-1 rounded-xl ${question.answers.length > 0 ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}>
              <p className="text-sm font-black">{question.answers.length}</p>
              <p className="text-[9px] font-black uppercase">Ans</p>
            </div>
          </div>
        </div>
        <h4 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 mb-2 leading-snug">{question.title}</h4>
        <p className="text-slate-500 text-sm line-clamp-2 mb-5 leading-relaxed">{question.content}</p>
        <div className="flex gap-2 flex-wrap items-center">
          <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-indigo-100">{question.subject}</span>
          <span className="bg-slate-50 text-slate-400 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-slate-100">{question.difficulty}</span>
          <div className="flex -space-x-1.5 ml-2">
            {question.tags.slice(0, 3).map(t => <span key={t} className="text-[10px] text-slate-400 font-bold px-1">#{t}</span>)}
          </div>
        </div>
      </div>
    </Link>
  );
};

// --- View Components ---

const Home: React.FC<{ questions: Question[] }> = ({ questions }) => {
  const [activeSubject, setActiveSubject] = useState<Subject | 'All'>('All');
  const [activeFilter, setActiveFilter] = useState<'Newest' | 'Top' | 'Urgent'>('Newest');

  const filteredQuestions = useMemo(() => {
    let q = [...questions];
    if (activeSubject !== 'All') q = q.filter(x => x.subject === activeSubject);
    if (activeFilter === 'Top') q.sort((a, b) => b.upvotes - a.upvotes);
    else if (activeFilter === 'Urgent') q = q.filter(x => x.urgency !== 'General discussion');
    else q.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return q;
  }, [questions, activeSubject, activeFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
             Academic Forum
          </h2>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm self-start">
          {['Newest', 'Top', 'Urgent'].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f as any)}
              className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${activeFilter === f ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
        <button
          onClick={() => setActiveSubject('All')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black border transition-all whitespace-nowrap uppercase tracking-wider ${activeSubject === 'All' ? 'bg-slate-900 border-slate-900 text-white shadow-xl' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`}
        >
          All Topics
        </button>
        {SUBJECTS.map(s => (
          <button
            key={s}
            onClick={() => setActiveSubject(s)}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black border transition-all whitespace-nowrap uppercase tracking-wider ${activeSubject === s ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid gap-6">
        {filteredQuestions.length > 0 ? (
          filteredQuestions.map(q => <QuestionListItem key={q.id} question={q} />)
        ) : (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-100">
            <Search className="w-16 h-16 text-slate-100 mx-auto mb-6" />
            <h3 className="text-xl font-black text-slate-800">No requests found</h3>
            <p className="text-slate-400 font-medium">Be the pioneer and ask the first question here!</p>
          </div>
        )}
      </div>

    </div>
  );
};

const QuestionDetail: React.FC<{ 
  questions: Question[], 
  user: User, 
  onAddAnswer: (qid: string, content: string) => void,
  onUpvoteQuestion: (qid: string) => void
}> = ({ questions, user, onAddAnswer, onUpvoteQuestion }) => {
  const { id } = useLocation().pathname.split('/').slice(-1).length ? { id: useLocation().pathname.split('/').pop() } : { id: '' };
  const question = questions.find(q => q.id === id);
  const [answerText, setAnswerText] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  if (!question) return <div className="p-12 text-center font-black text-slate-300">Request Expired or Not Found</div>;

  const handleAiHelp = async () => {
    setIsAiLoading(true);
    const help = await getAIAssistance(question.title, question.content);
    setAiResponse(help || null);
    setIsAiLoading(false);
  };

  return (
    <div className="space-y-8">
      <Link to="/" className="inline-flex items-center gap-2 text-xs font-black text-indigo-600 hover:translate-x-[-4px] transition-transform uppercase tracking-widest">
        <ChevronRight className="w-4 h-4 rotate-180" />
        Return to Feed
      </Link>
      <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/30 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="flex gap-8">
          <div className="flex flex-col items-center gap-3">
            <button 
              onClick={() => onUpvoteQuestion(question.id)}
              className="p-4 bg-slate-50 rounded-2xl hover:bg-indigo-600 text-slate-400 hover:text-white border border-slate-100 transition-all active:scale-95"
            >
              <ArrowUp className="w-7 h-7" />
            </button>
            <span className="text-2xl font-black text-slate-900">{question.upvotes}</span>
            <p className="text-[10px] font-black text-slate-300 uppercase">Votes</p>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">
                {question.subject}
              </span>
              <span className="text-xs text-slate-400 font-bold">Request by <b className="text-slate-800">Anonymous</b> • {new Date(question.createdAt).toLocaleDateString()}</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 leading-[1.1] mb-6 tracking-tight">{question.title}</h1>
            <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">{question.content}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-slate-900">{question.answers.length} Solutions</h3>
        <button 
          onClick={handleAiHelp}
          disabled={isAiLoading}
          className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black shadow-2xl transition-all active:scale-95 disabled:opacity-50"
        >
          <Zap className="w-4 h-4 fill-current text-indigo-400" />
          {isAiLoading ? 'ANALYZING...' : 'AI EXPLANATION'}
        </button>
      </div>
      {aiResponse && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8 relative shadow-sm">
           <div className="flex items-center gap-2 text-indigo-700 font-black text-xs uppercase mb-4 tracking-widest">
             <Star className="w-4 h-4 fill-current" /> Verified AI Suggestion
           </div>
          <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium">{aiResponse}</div>
        </div>
      )}
      <div className="space-y-6">
        {question.answers.map(ans => (
          <div key={ans.id} className={`bg-white rounded-3xl p-8 border transition-all ${ans.isAccepted ? 'border-green-500 bg-green-50/30' : 'border-slate-100'}`}>
            <p className="text-slate-700 mb-6 leading-relaxed font-medium">{ans.content}</p>
            <div className="flex items-center justify-between border-t border-slate-50 pt-6">
              <div className="flex items-center gap-3">
                <div>
                   <p className="text-sm font-black text-slate-900">Anonymous</p>
                   <p className="text-[10px] font-bold text-slate-400 uppercase">Subject Specialist</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                 {ans.isAccepted && (
                   <div className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-lg text-[10px] font-black uppercase">
                     <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                   </div>
                 )}
                 <span className="text-[10px] font-black text-slate-300">{new Date(ans.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm">
        <h3 className="text-xl font-black text-slate-900 mb-6">Contribute a Solution</h3>
        <textarea
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder="Break down your explanation clearly for your peers..."
          className="w-full min-h-[180px] p-6 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 transition-all font-medium"
        />
        <div className="flex justify-between items-center mt-6">
          <div className="text-xs font-bold text-slate-400">Be helpful, be respectful.</div>
          <button 
            onClick={() => { if (answerText.trim()) { onAddAnswer(question.id, answerText); setAnswerText(''); } }}
            className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95"
          >
            POST SOLUTION
          </button>
        </div>
      </div>
    </div>
  );
};

const NewQuestion: React.FC<{ onPost: (q: Partial<Question>) => void }> = ({ onPost }) => {
  const [formData, setFormData] = useState({ title: '', content: '', subject: 'General' as Subject, difficulty: 'Beginner' as Difficulty, type: 'Concept Question' as QuestionType, urgency: 'General discussion' as Urgency, tags: '' });
  const navigate = useNavigate();
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onPost({ ...formData, tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean) }); navigate('/'); };
  
  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-12 border border-slate-200 shadow-sm space-y-8">
      <div className="border-b border-slate-50 pb-8">
        <h2 className="text-4xl font-black mb-2 tracking-tight">Open a New Request</h2>
        <p className="text-slate-400 font-medium text-lg">Detailed requests get verified solutions 3x faster.</p>
      </div>
      
      <div>
        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Topic Title</label>
        <input 
          required 
          placeholder="e.g. Can someone help balance this redox reaction equation?"
          value={formData.title} 
          onChange={e => setFormData({...formData, title: e.target.value})} 
          className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-lg font-bold focus:ring-4 focus:ring-indigo-50 transition-all" 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Core Subject</label>
          <select 
            value={formData.subject} 
            onChange={e => setFormData({...formData, subject: e.target.value as Subject})} 
            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black appearance-none cursor-pointer hover:bg-slate-100 transition-colors"
          >
            {SUBJECTS.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Urgency Level</label>
          <select 
            value={formData.urgency} 
            onChange={e => setFormData({...formData, urgency: e.target.value as Urgency})} 
            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black appearance-none cursor-pointer hover:bg-slate-100 transition-colors"
          >
            <option value="General discussion">GENERAL CHAT</option>
            <option value="Needs answer soon">HELP SOON</option>
            <option value="Exam tomorrow">URGENT (EXAM)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Description & Context</label>
        <textarea 
          required 
          placeholder="Include what you've tried and specifically where you're stuck..."
          value={formData.content} 
          onChange={e => setFormData({...formData, content: e.target.value})} 
          className="w-full min-h-[250px] px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium text-lg leading-relaxed focus:ring-4 focus:ring-indigo-50 transition-all" 
        />
      </div>

      <div className="flex justify-end gap-6 pt-8 border-t border-slate-50">
        <button type="button" onClick={() => navigate('/')} className="px-8 py-4 font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Discard</button>
        <button type="submit" className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">Publish Request</button>
      </div>
    </form>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [user, setUser] = useState<User>(initialUser);
  const [questions, setQuestions] = useState<Question[]>(mockQuestions);
  const [searchQuery, setSearchQuery] = useState('');

  const mapAnswerRow = (row: any) => ({
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    content: row.content,
    createdAt: row.created_at,
    upvotes: row.upvotes ?? 0,
    isAccepted: row.is_accepted ?? false
  });

  const mapQuestionRow = (row: any, answers: any[] = []): Question => ({
    id: row.id,
    title: row.title,
    content: row.content,
    authorId: row.author_id,
    authorName: row.author_name,
    subject: row.subject,
    difficulty: row.difficulty,
    type: row.type,
    urgency: row.urgency,
    createdAt: row.created_at,
    upvotes: row.upvotes ?? 0,
    views: row.views ?? 0,
    tags: row.tags ?? [],
    answers: answers.map(mapAnswerRow)
  });

  const seedDatabase = async () => {
    if (!isSupabaseReady) return;
    const questionRows = mockQuestions.map(q => ({
      id: q.id,
      title: q.title,
      content: q.content,
      author_id: q.authorId,
      author_name: q.authorName,
      subject: q.subject,
      difficulty: q.difficulty,
      type: q.type,
      urgency: q.urgency,
      created_at: q.createdAt,
      upvotes: q.upvotes,
      views: q.views,
      tags: q.tags
    }));

    const answerRows = mockQuestions.flatMap(q =>
      q.answers.map(a => ({
        id: a.id,
        question_id: q.id,
        author_id: a.authorId,
        author_name: a.authorName,
        content: a.content,
        created_at: a.createdAt,
        upvotes: a.upvotes,
        is_accepted: a.isAccepted
      }))
    );

    const { error: questionError } = await supabase.from('questions').insert(questionRows);
    if (questionError) {
      console.error('Failed to seed questions', questionError);
      return;
    }
    if (answerRows.length > 0) {
      const { error: answerError } = await supabase.from('answers').insert(answerRows);
      if (answerError) {
        console.error('Failed to seed answers', answerError);
      }
    }
  };

  useEffect(() => {
    const loadQuestions = async () => {
      if (!isSupabaseReady) return;

      const { data: questionRows, error: questionError } = await supabase
        .from('questions')
        .select('*')
        .order('created_at', { ascending: false });

      if (questionError) {
        console.error('Failed to load questions', questionError);
        return;
      }

      if (!questionRows || questionRows.length === 0) {
        await seedDatabase();
        return loadQuestions();
      }

      const questionIds = questionRows.map(q => q.id);
      const { data: answerRows, error: answerError } = await supabase
        .from('answers')
        .select('*')
        .in('question_id', questionIds);

      if (answerError) {
        console.error('Failed to load answers', answerError);
      }

      const answersByQuestion = new Map<string, any[]>();
      (answerRows || []).forEach(row => {
        const list = answersByQuestion.get(row.question_id) || [];
        list.push(row);
        answersByQuestion.set(row.question_id, list);
      });

      const merged = questionRows.map(row => mapQuestionRow(row, answersByQuestion.get(row.id)));
      setQuestions(merged);
    };

    loadQuestions();
  }, []);

  const addQuestion = async (q: Partial<Question>) => {
    const newQ: Question = {
      id: `q${Date.now()}`, title: q.title || '', content: q.content || '', authorId: 'anon', authorName: 'Anonymous', subject: q.subject || 'General', difficulty: q.difficulty || 'Beginner', type: q.type || 'Concept Question', urgency: q.urgency || 'General discussion', createdAt: new Date().toISOString(), upvotes: 0, views: 0, answers: [], tags: q.tags || []
    };
    setQuestions(prev => [newQ, ...prev]);
    setUser(prev => ({ ...prev, points: prev.points + 10 }));

    if (!isSupabaseReady) return;
    const { data, error } = await supabase.from('questions').insert({
      id: newQ.id,
      title: newQ.title,
      content: newQ.content,
      author_id: 'anon',
      author_name: 'Anonymous',
      subject: newQ.subject,
      difficulty: newQ.difficulty,
      type: newQ.type,
      urgency: newQ.urgency,
      upvotes: newQ.upvotes,
      views: newQ.views,
      tags: newQ.tags
    }).select('*').single();
    if (error) {
      console.error('Failed to save question', error);
      setQuestions(prev => prev.filter(qi => qi.id !== newQ.id));
      return;
    }
    if (data) {
      setQuestions(prev => prev.map(qi => qi.id === newQ.id ? mapQuestionRow(data, []) : qi));
    }
  };

  const addAnswer = async (qid: string, content: string) => {
    const newAnswerId = `a${Date.now()}`;
    const createdAt = new Date().toISOString();
    setQuestions(prev => prev.map(q => {
      if (q.id === qid) {
        const newAns = { id: newAnswerId, authorId: 'anon', authorName: 'Anonymous', content, createdAt, upvotes: 0, isAccepted: false };
        return { ...q, answers: [...q.answers, newAns] };
      }
      return q;
    }));
    setUser(prev => ({ ...prev, points: prev.points + 25 }));

    if (!isSupabaseReady) return;
    const { data, error } = await supabase.from('answers').insert({
      id: newAnswerId,
      question_id: qid,
      author_id: 'anon',
      author_name: 'Anonymous',
      content,
      upvotes: 0,
      is_accepted: false
    }).select('*').single();
    if (error) {
      console.error('Failed to save answer', error);
      setQuestions(prev => prev.map(q => q.id === qid ? { ...q, answers: q.answers.filter(a => a.id !== newAnswerId) } : q));
      return;
    }
    if (data) {
      setQuestions(prev => prev.map(q => {
        if (q.id !== qid) return q;
        return {
          ...q,
          answers: q.answers.map(a => a.id === newAnswerId ? mapAnswerRow(data) : a)
        };
      }));
    }
  };

  const upvoteQuestion = async (qid: string) => {
    let nextUpvotes = 0;
    setQuestions(prev => prev.map(q => {
      if (q.id === qid) {
        nextUpvotes = q.upvotes + 1;
        return { ...q, upvotes: nextUpvotes };
      }
      return q;
    }));
    if (!isSupabaseReady) return;
    const { error } = await supabase.from('questions').update({ upvotes: nextUpvotes }).eq('id', qid);
    if (error) {
      console.error('Failed to upvote', error);
      setQuestions(prev => prev.map(q => q.id === qid ? { ...q, upvotes: Math.max(0, q.upvotes - 1) } : q));
    }
  };

  const filteredQuestions = useMemo(() => {
    if (!searchQuery) return questions;
    const q = searchQuery.toLowerCase();
    return questions.filter(x => x.title.toLowerCase().includes(q) || x.content.toLowerCase().includes(q));
  }, [questions, searchQuery]);

  const subjectCounts = useMemo(() => {
    const counts: Record<Subject, number> = {} as Record<Subject, number>;
    SUBJECTS.forEach(s => { counts[s] = 0; });
    questions.forEach(q => {
      if (counts[q.subject] !== undefined) counts[q.subject] += 1;
    });
    return counts;
  }, [questions]);

  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="bg-indigo-600 p-2.5 rounded-2xl group-hover:rotate-12 transition-transform shadow-lg shadow-indigo-100"><BookOpen className="w-6 h-6 text-white" /></div>
              <span className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">FOR<span className="text-indigo-600">UM</span></span>
            </Link>
          </div>
          
          <div className="flex-1 max-w-xl relative group hidden sm:block">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search concepts, homework, or experts..." 
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-14 pr-6 outline-none focus:ring-4 focus:ring-indigo-50 transition-all text-sm font-bold placeholder:text-slate-300" 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
            />
          </div>

          <div className="flex items-center gap-4">
             <Link to="/new-question" className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-2xl hover:bg-black transition-all active:scale-95 group">
                <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> 
                <span className="hidden sm:inline">Ask Question</span>
             </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-10 w-full flex flex-col lg:flex-row gap-10 flex-1">
        {/* Left Sidebar (Categories) */}
        <aside className="lg:w-64 space-y-10 flex-shrink-0 hidden lg:block">
          <div className="space-y-2">
            <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-4 mb-4">Core Navigation</h5>
            <Link to="/" className={`flex items-center gap-4 px-5 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${location.pathname === '/' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-100' : 'text-slate-500 hover:bg-slate-100'}`}>
              <MessageSquare className="w-5 h-5" /> All Feed
            </Link>
          </div>

          <div className="space-y-1">
             <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-4 mb-4">Subject Tags</h5>
             {SUBJECTS.map(s => (
               <button key={s} className="w-full flex items-center justify-between px-5 py-3 text-xs font-bold text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl transition-all">
                 <span>{s}</span>
                 <span className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded-md">{subjectCounts[s] ?? 0}</span>
               </button>
             ))}
          </div>

        </aside>

        {/* Main Feed */}
        <main className="flex-1 min-w-0">
          <Routes>
            <Route path="/" element={<Home questions={filteredQuestions} />} />
            <Route path="/question/:id" element={<QuestionDetail questions={questions} user={user} onAddAnswer={addAnswer} onUpvoteQuestion={upvoteQuestion} />} />
            <Route path="/new-question" element={<NewQuestion onPost={addQuestion} />} />
          </Routes>
        </main>

      </div>

      {/* Persistent Challenges Footer */}
    </div>
  );
};

const RootApp = () => (
  <HashRouter>
    <App />
  </HashRouter>
);

export default RootApp;
