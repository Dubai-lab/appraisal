import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Layout } from '../../components/layout/Layout';
import axiosInstance from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useNotification } from '../../hooks/useNotification';
import { useAuth } from '../../hooks/useAuth';
import { useCreateDeanReview } from '../../hooks/useDean';
import '../dean/dean.module.css';

export const ReviewCollaborationPage = () => {
  const { managerReviewId } = useParams<{ managerReviewId: string }>();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const { user } = useAuth();
  const [hodResponse, setHodResponse] = useState('');
  const [agreedWithDean, setAgreedWithDean] = useState<boolean | null>(null);

  // Dean form state
  const [deanFormData, setDeanFormData] = useState({
    comments: '',
    consistencyCheck: 'consistent' as 'consistent' | 'rating-too-high' | 'rating-too-low' | 'recommendation-harsh' | 'other',
    recommendationOverride: '' as string,
    overrideJustification: '',
    flagForAppeal: false,
    flagForHRAction: false,
  });

  const createDeanReview = useCreateDeanReview();

  // Fetch collaboration view data
  const { data: collaborationData, isLoading, error } = useQuery({
    queryKey: ['reviewCollaboration', managerReviewId],
    queryFn: async () => {
      if (!managerReviewId) throw new Error('No review ID provided');
      const response = await axiosInstance.get(
        API_ENDPOINTS.HOD_FEEDBACK.COLLABORATION(managerReviewId),
      );
      return response.data;
    },
    enabled: !!managerReviewId,
  });

  // Prefill HOD response if exists
  useEffect(() => {
    if (collaborationData?.hodResponse) {
      setAgreedWithDean(collaborationData.hodResponse.agreedWithDean);
      setHodResponse(collaborationData.hodResponse.comments || '');
    }
  }, [collaborationData]);

  // Mutation for HOD to respond
  const respondMutation = useMutation({
    mutationFn: async (data: { agreedWithDean: boolean; comments?: string }) => {
      const response = await axiosInstance.post(
        API_ENDPOINTS.HOD_FEEDBACK.RESPOND_TO_FEEDBACK(managerReviewId!),
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      addNotification('Your response has been recorded', 'success');
      setTimeout(() => navigate(-1), 1500);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      addNotification(
        err.response?.data?.message || 'Failed to submit response',
        'error',
      );
    },
  });

  const handleSubmitResponse = () => {
    if (agreedWithDean === null) {
      addNotification('Please select Agree or Disagree', 'error');
      return;
    }

    respondMutation.mutate({
      agreedWithDean,
      comments: hodResponse || undefined,
    });
  };

  const handleSubmitDeanReview = async () => {
    if (!deanFormData.comments.trim()) {
      addNotification('Please provide comments for your review', 'error');
      return;
    }

    if (deanFormData.recommendationOverride && !deanFormData.overrideJustification?.trim()) {
      addNotification('Please provide justification for override', 'error');
      return;
    }

    try {
      await createDeanReview.mutateAsync({
        managerReviewId: managerReviewId!,
        ...deanFormData,
        recommendationOverride: deanFormData.recommendationOverride || undefined,
        overrideJustification: deanFormData.overrideJustification || undefined,
      });
      addNotification('Dean review submitted successfully', 'success');
      // Refresh the page or navigate
      window.location.reload();
    } catch (error) {
      console.error('Error submitting dean review:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-gray-600">Loading review collaboration data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">
          Error loading collaboration view: {String(error)}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Review Collaboration: Agreement Process
          </h1>
          <p className="text-gray-600">
            Dean and HOD feedback review before employee can see final appraisal
          </p>
        </div>

        {/* Employee Info */}
        <div className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-blue-500">
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Employee</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="text-lg font-semibold">
                {collaborationData?.employee?.firstName}{' '}
                {collaborationData?.employee?.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Department</p>
              <p className="text-lg font-semibold">
                {collaborationData?.employee?.department?.name}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* HOD's Original Submission */}
          <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center mr-2 text-sm">
                1
              </span>
              HOD's Original Submission
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Rating</p>
                <p className="text-2xl font-bold text-green-600">
                  {collaborationData?.hodSubmission?.rating}/5
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Recommendation</p>
                <p className="text-lg font-semibold text-gray-800">
                  {collaborationData?.hodSubmission?.recommendation}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Comments</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded">
                  {collaborationData?.hodSubmission?.comments}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Strengths</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded">
                  {collaborationData?.hodSubmission?.strengths}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Development Areas</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded">
                  {collaborationData?.hodSubmission?.developmentAreas}
                </p>
              </div>
              <div className="text-xs text-gray-500 pt-2 border-t">
                <p>
                  Submitted by: {collaborationData?.hodSubmission?.submittedBy}
                </p>
                <p>
                  Date:{' '}
                  {new Date(
                    collaborationData?.hodSubmission?.submittedAt,
                  ).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Dean's Feedback */}
          <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <span className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center mr-2 text-sm">
                2
              </span>
              Dean's Feedback
            </h3>
            {collaborationData?.deanFeedback ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Consistency Check</p>
                  <div className="mt-1 px-3 py-2 bg-purple-50 rounded">
                    <span
                      className={`text-sm font-semibold ${
                        collaborationData.deanFeedback.consistencyCheck ===
                        'consistent'
                          ? 'text-green-600'
                          : 'text-orange-600'
                      }`}
                    >
                      {collaborationData.deanFeedback.consistencyCheck}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Recommendation Override</p>
                  <p className="text-gray-700">
                    {collaborationData.deanFeedback.recommendationOverride
                      ? `Override to: ${collaborationData.deanFeedback.recommendationOverride}`
                      : 'No override - agrees with HOD'}
                  </p>
                </div>
                {collaborationData.deanFeedback.overrideJustification && (
                  <div>
                    <p className="text-sm text-gray-600">Override Justification</p>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded">
                      {collaborationData.deanFeedback.overrideJustification}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Dean's Comments</p>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded">
                    {collaborationData.deanFeedback.deanComments}
                  </p>
                </div>
                {collaborationData.deanFeedback.flaggedForAppeal && (
                  <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                    <p className="text-yellow-800 text-sm font-semibold">
                      ⚠️ Flagged for Appeal
                    </p>
                  </div>
                )}
                <div className="text-xs text-gray-500 pt-2 border-t">
                  <p>Submitted by: {collaborationData.deanFeedback.submittedBy}</p>
                  <p>
                    Date:{' '}
                    {new Date(
                      collaborationData.deanFeedback.submittedAt,
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No dean feedback yet</p>
                {user?.role?.name === 'DEAN' && (
                  <p className="text-sm mt-2">Use the form below to provide feedback</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Agreement Status */}
        <div className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-blue-500">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-2 text-sm">
              3
            </span>
            Agreement Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
              <span className="text-gray-700 font-semibold">Current Status:</span>
              <span className="text-lg font-bold text-blue-600">
                {collaborationData?.agreement?.status}
              </span>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-gray-700">
                {collaborationData?.agreement?.message}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`inline-block w-3 h-3 rounded-full ${
                  collaborationData?.agreement?.isReadyForStudent
                    ? 'bg-green-500'
                    : 'bg-red-500'
                }`}
              ></span>
              <p className="text-gray-700">
                Ready for Employee:{' '}
                <span
                  className={`font-bold ${
                    collaborationData?.agreement?.isReadyForStudent
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {collaborationData?.agreement?.isReadyForEmployee
                    ? 'YES ✅'
                    : 'NO ❌'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Dean Feedback Form (only if Dean can submit) */}
        {collaborationData?.canDeanSubmit && user?.role?.name === 'DEAN' && (
          <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Provide Your Dean Feedback
            </h3>
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded border border-red-200">
                <p className="text-red-800 text-sm mb-3">
                  🔍 Review the HOD's submission above and provide your consistency check and feedback.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Consistency Check *
                </label>
                <select
                  value={deanFormData.consistencyCheck}
                  onChange={(e) =>
                    setDeanFormData({
                      ...deanFormData,
                      consistencyCheck: e.target.value as 'consistent' | 'rating-too-high' | 'rating-too-low' | 'recommendation-harsh' | 'other',
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="consistent">Consistent with expectations</option>
                  <option value="rating-too-high">Rating seems too high</option>
                  <option value="rating-too-low">Rating seems too low</option>
                  <option value="recommendation-harsh">Recommendation seems harsh</option>
                  <option value="other">Other concerns</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Dean Comments *
                </label>
                <textarea
                  value={deanFormData.comments}
                  onChange={(e) => setDeanFormData({ ...deanFormData, comments: e.target.value })}
                  placeholder="Provide your detailed review comments..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Override Recommendation (Optional)
                </label>
                <select
                  value={deanFormData.recommendationOverride}
                  onChange={(e) =>
                    setDeanFormData({
                      ...deanFormData,
                      recommendationOverride: e.target.value,
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Keep HOD recommendation</option>
                  <option value="promote">Promote</option>
                  <option value="retain">Retain</option>
                  <option value="train">Training Required</option>
                  <option value="PIP">Performance Improvement Plan</option>
                  <option value="dismiss">Dismiss</option>
                </select>
              </div>

              {deanFormData.recommendationOverride && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Justification for Override *
                  </label>
                  <textarea
                    value={deanFormData.overrideJustification}
                    onChange={(e) =>
                      setDeanFormData({ ...deanFormData, overrideJustification: e.target.value })
                    }
                    placeholder="Explain why you're overriding the HOD's recommendation"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                  />
                </div>
              )}

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={deanFormData.flagForAppeal}
                    onChange={(e) =>
                      setDeanFormData({ ...deanFormData, flagForAppeal: e.target.checked })
                    }
                  />
                  <span className="text-sm">Flag for Appeal</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={deanFormData.flagForHRAction}
                    onChange={(e) =>
                      setDeanFormData({ ...deanFormData, flagForHRAction: e.target.checked })
                    }
                  />
                  <span className="text-sm">Flag for HR Action</span>
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmitDeanReview}
                  disabled={createDeanReview.isPending}
                  className="flex-1 py-3 px-4 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  {createDeanReview.isPending
                    ? 'Submitting...'
                    : 'Submit Dean Feedback'}
                </button>
                <button
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HOD Response Section (only if HOD can respond) */}
        {collaborationData?.canRespond && (
          <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Your Response (HOD)
            </h3>
            <div className="space-y-4">
              <div className="bg-orange-50 p-4 rounded border border-orange-200">
                <p className="text-orange-800 text-sm mb-3">
                  📋 Do you agree with the dean's consistency check and feedback?
                </p>
              </div>

              <div className="flex gap-4 mb-4">
                <button
                  onClick={() => setAgreedWithDean(true)}
                  className={`flex-1 py-3 px-4 rounded font-semibold transition ${
                    agreedWithDean === true
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  ✅ Agree with Dean
                </button>
                <button
                  onClick={() => setAgreedWithDean(false)}
                  className={`flex-1 py-3 px-4 rounded font-semibold transition ${
                    agreedWithDean === false
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  ❌ Disagree with Dean
                </button>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Add your response (optional):
                </label>
                <textarea
                  value={hodResponse}
                  onChange={(e) => setHodResponse(e.target.value)}
                  placeholder="Explain your agreement or disagreement..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmitResponse}
                  disabled={respondMutation.isPending || agreedWithDean === null}
                  className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  {respondMutation.isPending
                    ? 'Submitting...'
                    : collaborationData?.hodResponse
                    ? 'Update Your Response'
                    : 'Submit Your Response'}
                </button>
                <button
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

                </div>
      </div>
    </Layout>
  );
};

export default ReviewCollaborationPage;
