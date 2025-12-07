import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { Controller, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CategoryService } from "../services/category.service";
import { 
  CreateCategoryDTO, 
  UpdateCategoryDTO, 
  CategoryResponseDTO, 
  CategoriesListResponseDTO,
  ReorderBoardDTO,
  ReorderBoardResponseDTO
} from "../dto/category.dto";
import { JwtAuthGuard } from "src/user/guards/jwt-auth.guard";
import { UserId } from "src/common";

@ApiTags('Categories')
@ApiBearerAuth()
@Controller({ path: 'categories' })
@UseGuards(JwtAuthGuard)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @TypedRoute.Post()
  async create(
    @UserId() userId: string,
    @TypedBody() body: CreateCategoryDTO
  ): Promise<CategoryResponseDTO> {
    return this.categoryService.create(userId, body);
  }

  @TypedRoute.Get()
  async getCategories(@UserId() userId: string): Promise<CategoriesListResponseDTO> {
    return this.categoryService.getCategories(userId);
  }

  @TypedRoute.Patch('reorder/board')
  async reorderBoard(
    @UserId() userId: string,
    @TypedBody() body: ReorderBoardDTO
  ): Promise<ReorderBoardResponseDTO> {
    return this.categoryService.reorderBoard(userId, body);
  }

  @TypedRoute.Patch(':id')
  async update(
    @UserId() userId: string,
    @TypedParam('id') id: string,
    @TypedBody() body: UpdateCategoryDTO
  ): Promise<CategoryResponseDTO> {
    return this.categoryService.updateCategory(userId, id, body);
  }

  @TypedRoute.Delete(':id')
  async delete(
    @UserId() userId: string,
    @TypedParam('id') id: string
  ): Promise<CategoryResponseDTO> {
    return this.categoryService.deleteCategory(userId, id);
  }
}
