import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Req,
  Query,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';

import { ReviewsService } from './reviews.service';
import { CreateSelfReviewDto } from './dto/create-self-review.dto';
import {
  CreateManagerReviewDto,
  CreatePeerReviewDto,
} from './dto/create-review.dto';

@Controller('reviews')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // ---------------------------------------------------------
  // SELF REVIEW ENDPOINTS
  // ---------------------------------------------------------

  @Post('self')
  async createSelfReview(@Body() dto: CreateSelfReviewDto, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.createSelfReview(dto, req.user);
  }

  @Get('self/:employeeId')
  async getSelfReview(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Req() req: any,
  ) {
    // SECURITY: Only allow access to authenticated user's own self-review
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const userEmployeeId = req.user?.employee?.id;
    if (!userEmployeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    if (userEmployeeId !== employeeId) {
      throw new ForbiddenException('You can only view your own self-review');
    }
    return this.reviewsService.getSelfReview(userEmployeeId);
  }

  @Get('self/department/:departmentId')
  async getSelfReviewsByDepartment(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query('cycleId') cycleId?: string,
  ) {
    return this.reviewsService.getSelfReviewsByDepartment(departmentId, cycleId);
  }

  @Patch('self/:employeeId')
  async updateSelfReview(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Body() dto: Partial<CreateSelfReviewDto>,
    @Req() req: any,
  ) {
    // SECURITY: Verify user is updating their own self-review
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const userEmployeeId = req.user?.employee?.id;
    if (!userEmployeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    if (userEmployeeId !== employeeId) {
      throw new ForbiddenException('You can only update your own self-review');
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.updateSelfReview(employeeId, dto, req.user);
  }

  @Post('self/:employeeId/submit')
  async submitSelfReviewDraft(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Req() req: any,
  ) {
    // SECURITY: Verify user is submitting their own self-review
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const userEmployeeId = req.user?.employee?.id;
    if (!userEmployeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    if (userEmployeeId !== employeeId) {
      throw new ForbiddenException('You can only submit your own self-review');
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.submitSelfReviewDraft(employeeId, req.user);
  }

  // ---------------------------------------------------------
  // MANAGER REVIEW ENDPOINTS
  // ---------------------------------------------------------

  @Post('manager')
  async createManagerReview(
    @Body() dto: CreateManagerReviewDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.createManagerReview(dto, req.user);
  }

  @Get('manager/self-review/:selfReviewId')
  async getManagerReview(
    @Param('selfReviewId', ParseUUIDPipe) selfReviewId: string,
  ) {
    return this.reviewsService.getManagerReview(selfReviewId);
  }

  @Get('manager/employee/:employeeId')
  async getManagerReviewsByEmployee(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Req() req: any,
  ) {
    // SECURITY: Always use the authenticated user's employee, not the URL parameter
    // This prevents employees from viewing other employees' reviews
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const userEmployeeId = req.user?.employee?.id;
    if (!userEmployeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    // Only allow access to their own reviews
    if (userEmployeeId !== employeeId) {
      throw new ForbiddenException('You can only view your own manager reviews');
    }
    return this.reviewsService.getManagerReviewsByEmployee(userEmployeeId);
  }

  @Patch('manager/self-review/:selfReviewId')
  async updateManagerReview(
    @Param('selfReviewId', ParseUUIDPipe) selfReviewId: string,
    @Body() dto: Partial<CreateManagerReviewDto>,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.updateManagerReview(selfReviewId, dto, req.user);
  }

  // ---------------------------------------------------------
  // PEER REVIEW ENDPOINTS
  // ---------------------------------------------------------

  @Post('peer')
  async createPeerReview(@Body() dto: CreatePeerReviewDto, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.createPeerReview(dto, req.user);
  }

  @Get('peer/objective/:objectiveId')
  async getPeerReviewsForObjective(
    @Param('objectiveId', ParseUUIDPipe) objectiveId: string,
  ) {
    return this.reviewsService.getPeerReviewsForObjective(objectiveId);
  }

  @Get('peer/employee/:employeeId')
  async getPeerReviewsByEmployee(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Req() req: any,
  ) {
    // SECURITY: Only allow access to authenticated user's own peer reviews
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const userEmployeeId = req.user?.employee?.id;
    if (!userEmployeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    if (userEmployeeId !== employeeId) {
      throw new ForbiddenException('You can only view your own peer reviews');
    }
    return this.reviewsService.getPeerReviewsByEmployee(userEmployeeId);
  }

  @Patch('peer/:reviewId')
  async updatePeerReview(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Body() dto: Partial<CreatePeerReviewDto>,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.updatePeerReview(reviewId, dto, req.user);
  }

  // ---------------------------------------------------------
  // BATCH OPERATIONS
  // ---------------------------------------------------------

  @Get('all/objective/:objectiveId')
  async getAllReviewsForObjective(
    @Param('objectiveId', ParseUUIDPipe) objectiveId: string,
  ) {
    return this.reviewsService.getAllReviewsForObjective(objectiveId);
  }

  // ---------------------------------------------------------
  // DEAN REVIEW ENDPOINTS
  // ---------------------------------------------------------

  /**
   * Get all manager reviews for dean to review (across all departments)
   */
  @Get('dean/manager-reviews')
  async getAllManagerReviewsForDean(
    @Req() req: any,
  ) {
    const skip = req.query.skip || 0;
    const take = req.query.take || 50;
    const status = req.query.status || 'pending-dean-review';
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getAllManagerReviewsForDean(
      { skip: parseInt(skip), take: parseInt(take), status },
      req.user,
    );
  }

  /**
   * Get single manager review for detailed review
   */
  @Get('dean/manager-reviews/:reviewId')
  async getManagerReviewForDean(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getManagerReviewForDean(reviewId, req.user);
  }

  /**
   * Create Dean Review
   */
  @Post('dean')
  async createDeanReview(@Body() dto: any, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.createDeanReview(dto, req.user);
  }

  /**
   * Get dashboard statistics for Dean
   */
  @Get('dean/dashboard-stats')
  async getDeanDashboardStats(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getDeanDashboardStats(req.user);
  }

  /**
   * Get department statistics for all departments
   */
  @Get('dean/department-stats')
  async getDepartmentStats(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getDepartmentStats(req.user);
  }

  /**
   * Flag an employee for special attention
   */
  @Post('dean/:managerReviewId/flag')
  async flagEmployee(
    @Param('managerReviewId', ParseUUIDPipe) managerReviewId: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.flagEmployee(managerReviewId, dto, req.user);
  }

  /**
   * Search reviews with advanced filters
   */
  @Get('dean/search')
  async searchReviews(@Req() req: any) {
    const searchParams = {
      query: req.query.query,
      department: req.query.department,
      rating: req.query.rating,
      recommendation: req.query.recommendation,
      skip: parseInt(req.query.skip) || 0,
      take: parseInt(req.query.take) || 50,
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.searchReviews(searchParams, req.user);
  }

  // ---------------------------------------------------------
  // EMPLOYEE FINAL APPRAISAL ENDPOINTS
  // ---------------------------------------------------------

  /**
   * Get employee's final appraisal (only after dean approval)
   * Available only in appeal window
   */
  @Get('my-final-appraisal/:cycleId')
  async getEmployeeFinalAppraisal(
    @Param('cycleId', ParseUUIDPipe) cycleId: string,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const employee = req.user.employee;
    if (!employee) {
      throw new Error('Only employees can view their final appraisal');
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getEmployeeFinalAppraisal(employee.id, cycleId);
  }

  // ---------------------------------------------------------
  // HOD FEEDBACK ENDPOINTS
  // ---------------------------------------------------------

  /**
   * Get all reviews submitted by HOD (for HOD dashboard)
   * Shows reviews pending dean review or awaiting HOD agreement
   */
  @Get('my-reviews')
  async getMyReviews(@Req() req: any) {
    const skip = req.query.skip || 0;
    const take = req.query.take || 50;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getHodSubmittedReviews(
      req.user.id,
      { skip: parseInt(skip), take: parseInt(take) }
    );
  }

  /**
   * Get dean feedback on HOD's manager review
   */
  @Get('my-reviews/:managerReviewId/dean-feedback')
  async getHodDeanFeedback(
    @Param('managerReviewId', ParseUUIDPipe) managerReviewId: string,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getHodDeanFeedback(req.user.id, managerReviewId);
  }

  /**
   * HOD responds to dean feedback (agree or disagree)
   * This is part of the two-step agreement workflow
   */
  @Post('my-reviews/:managerReviewId/dean-feedback/respond')
  async hodRespondToDeanFeedback(
    @Param('managerReviewId', ParseUUIDPipe) managerReviewId: string,
    @Body() dto: { agreedWithDean: boolean; comments?: string },
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.hodRespondToDeanFeedback(managerReviewId, dto, req.user);
  }

  /**
   * Get review for dean & HOD collaboration (agreement view)
   * Shows both sides' submissions and tracks agreement status
   */
  @Get('collaboration/:managerReviewId')
  async getReviewForAgreement(
    @Param('managerReviewId', ParseUUIDPipe) managerReviewId: string,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.reviewsService.getReviewForAgreement(managerReviewId, req.user);
  }

  // ---------------------------------------------------------
  // HISTORY ENDPOINTS - FOR COMPLETED CYCLES
  // ---------------------------------------------------------

  /**
   * Get employee's history of self-reviews from closed cycles
   * Shows past performance reviews and feedback
   */
  @Get('history/employee')
  async getEmployeeHistoryReviews(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const userEmployeeId = req.user?.employee?.id;
    if (!userEmployeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    return this.reviewsService.getEmployeeHistoryReviews(userEmployeeId);
  }

  /**
   * Get employee's history of self-reviews they submitted
   * Shows past self-reviews from closed cycles only
   */
  @Get('history/self-reviews')
  async getEmployeeSelfReviewHistory(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const employeeId = req.user?.employee?.id;
    if (!employeeId) {
      throw new ForbiddenException('Employee information not found in authenticated user');
    }
    return this.reviewsService.getEmployeeSelfReviewHistory(employeeId);
  }

  /**
   * Get manager/HOD/Dean's history of reviews they submitted
   * Shows past performance reviews they have given to employees
   */
  @Get('history/reviewer')
  async getReviewerHistorySubmissions(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const reviewerId = req.user?.id;
    if (!reviewerId) {
      throw new ForbiddenException('User information not found');
    }
    return this.reviewsService.getReviewerHistorySubmissions(reviewerId);
  }
}
