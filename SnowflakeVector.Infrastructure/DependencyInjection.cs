using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SnowflakeVector.Core.Options;
using SnowflakeVector.Core.Services;
using SnowflakeVector.Infrastructure.Services;

namespace SnowflakeVector.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddSnowflakeVectorInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<SnowflakeOptions>(configuration.GetSection("Snowflake"));
        services.Configure<AzureOpenAiOptions>(configuration.GetSection("AzureOpenAI"));

        services.AddSingleton<IDocumentSplitter, PdfDocumentSplitter>();
        services.AddHttpClient<IEmbeddingService, AzureOpenAiEmbeddingService>();
        services.AddHttpClient<IChatService, AzureOpenAiChatService>();
        services.AddSingleton<IVectorRepository, SnowflakeVectorRepository>();

        return services;
    }
}
