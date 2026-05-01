/**
 * HOD Review Dean Feedback Page
 * HOD views dean feedback on their manager reviews and responds with agreement/disagreement
 */

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import axiosInstance from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useNotification } from '../../hooks/useNotification';
import '../hod/hod.module.css';

export const ReviewDeanFeedbackPage = () => {
  const { managerReviewId } = useParams<{ managerReviewId: string }>();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [hodResponse, setHodResponse] = useState('');
  const [agreedWithDean, setAgreedWithDean] = useState<boolean | null>(null);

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

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-gray-600">Loading dean feedback...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Card>
          <CardBody>
            <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">
                Error loading feedback: {String(error)}
              </p>
              <button
                onClick={() => navigate(-1)}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Go Back
              </button>
            </div>
          </CardBody>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Review Dean Feedback
            </h1>
            <p className="text-gray-600">
              Provide your response to dean's consistency check before final approval
            </p>
          </div>

          {/* Employee Info */}
          <Card className="mb-6 border-l-4 border-blue-500">
            <CardHeader>
              <h2 className="text-xl font-semibold">Employee Details</h2>
            </CardHeader>
            <CardBody>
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
            </CardBody>
          </Card>

          {/* Your Submission vs Dean Feedback */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Your Original Submission */}
            <Card className="border-l-4 border-green-500">
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center">
                  <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center mr-2 text-sm">
                    1
                  </span>
                  Your Submission
                </h3>
              </CardHeader>
              <CardBody>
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
                </div>
              </CardBody>
            </Card>

            {/* Dean's Feedback */}
            <Card className="border-l-4 border-purple-500">
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center">
                  <span className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center mr-2 text-sm">
                    2
                  </span>
                  Dean's Feedback
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Consistency Check</p>
                    <div className="mt-1 px-3 py-2 bg-purple-50 rounded">
                      <span
                        className={`text-sm font-semibold ${
                          collaborationData?.deanFeedback?.consistencyCheck ===
                          'consistent'
                            ? 'text-green-600'
                            : 'text-orange-600'
                        }`}
                      >
                        {collaborationData?.deanFeedback?.consistencyCheck}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Recommendation Override</p>
                    <p className="text-gray-700">
                      {collaborationData?.deanFeedback?.recommendationOverride
                        ? `Override to: ${collaborationData?.deanFeedback?.recommendationOverride}`
                        : 'No override - agrees with your assessment'}
                    </p>
                  </div>
                  {collaborationData?.deanFeedback?.overrideJustification && (
                    <div>
                      <p className="text-sm text-gray-600">Override Justification</p>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded">
                        {collaborationData?.deanFeedback?.overrideJustification}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-600">Dean's Comments</p>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded">
                      {collaborationData?.deanFeedback?.deanComments}
                    </p>
                  </div>
                  {collaborationData?.deanFeedback?.flaggedForAppeal && (
                    <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                      <p className="text-yellow-800 text-sm font-semibold">
                        ⚠️ Flagged for Appeal
                      </p>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Status & Response Section */}
          {collaborationData?.canRespond ? (
            <Card className="border-l-4 border-orange-500">
              <CardHeader>
                <h3 className="text-lg font-semibold">Your Response</h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  <div className="bg-orange-50 p-4 rounded border border-orange-200">
                    <p className="text-orange-800 text-sm mb-3">
                      📋 Do you agree with the dean's consistency check and
                      feedback?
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
                      disabled={
                        respondMutation.isPending || agreedWithDean === null
                      }
                      className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                    >
                      {respondMutation.isPending
                        ? 'Submitting...'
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
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardBody>
                <div className="bg-green-50 p-6 rounded border border-green-200">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">
                    ✅ Your Response Recorded
                  </h3>
                  <div className="space-y-2">
                    <p className="text-green-700">
                      <span className="font-semibold">Status:</span>{' '}
                      {collaborationData?.hodResponse?.agreedWithDean
                        ? 'Agreed with Dean'
                        : 'Disagreed with Dean'}
                    </p>
                    {collaborationData?.hodResponse?.comments && (
                      <p className="text-green-700">
                        <span className="font-semibold">Your Comment:</span>{' '}
                        {collaborationData?.hodResponse?.comments}
                      </p>
                    )}
                    <p className="text-sm text-green-600">
                      Response recorded on:{' '}
                      {new Date(
                        collaborationData?.hodResponse?.respondedAt,
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Agreement Status Summary */}
          <Card className="mt-6">
            <CardHeader>
              <h3 className="text-lg font-semibold">Agreement Status</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                  <span className="text-gray-700 font-semibold">
                    Current Status:
                  </span>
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
                      collaborationData?.agreement?.isReadyForEmployee
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                  ></span>
                  <p className="text-gray-700">
                    Ready for Employee:{' '}
                    <span
                      className={`font-bold ${
                        collaborationData?.agreement?.isReadyForEmployee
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
            </CardBody>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ReviewDeanFeedbackPage;
